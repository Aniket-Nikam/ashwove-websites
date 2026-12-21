import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
// Lathed optical insert and a drilled conversion kit. Dimensions in model space.
export function kit(scene) {
  const metal = (color, roughness = 0.32) =>
    new T.MeshStandardMaterial({
      color,
      metalness: 0.78,
      roughness,
      side: T.DoubleSide,
    });
  const steel = metal(0xbcbab3),
    oxide = metal(0x39383a),
    copper = metal(0xd98035);
  function add(g, m, x, y, z) {
    let o = new T.Mesh(g, m);
    o.position.set(x, y, z);
    scene.add(o);
    return o;
  }
  const cup = add(
    new T.LatheGeometry(
      [
        [0.027, 0],
        [0.05, 0.005],
        [0.08, 0.017],
        [0.11, 0.035],
        [0.13, 0.06],
        [0.135, 0.06],
        [0.135, 0.056],
        [0.11, 0.03],
        [0.08, 0.012],
        [0.027, -0.005],
      ].map((p) => new T.Vector2(...p)),
      96,
    ),
    steel,
    -0.036,
    0.527,
    -0.745,
  );
  cup.rotation.x = -Math.PI / 2;
  const bulb = add(
    new T.SphereGeometry(0.026, 32, 24),
    new T.MeshStandardMaterial({ color: 0xffefc9, emissive: 0xffc583 }),
    -0.036,
    0.527,
    -0.784,
  );
  bulb.scale.z = 1.45;
  const seal = add(
    new T.TorusGeometry(0.14, 0.006, 12, 96),
    oxide,
    -0.036,
    0.527,
    -0.807,
  );
  function plate(x, y, z, r, bore, holes, depth, mat) {
    let shape = new T.Shape();
    shape.absarc(0, 0, r, 0, Math.PI * 2, false);
    function hole(u, w, size) {
      let p = new T.Path();
      p.absarc(u, w, size, 0, Math.PI * 2, true);
      shape.holes.push(p);
    }
    hole(0, 0, bore);
    for (let [n, radius, size] of holes)
      for (let i = 0; i < n; i++) {
        let a = (i * Math.PI * 2) / n;
        hole(radius * Math.cos(a), radius * Math.sin(a), size);
      }
    let geo = new T.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: false,
      curveSegments: 12,
    });
    geo.rotateY(Math.PI / 2);
    return add(geo, mat, x, y, z);
  }
  const rotor = plate(
    0.159,
    -0.26,
    -1.06,
    0.237,
    0.112,
    [
      [24, 0.218, 0.008],
      [24, 0.198, 0.007],
      [10, 0.15, 0.023],
    ],
    0.009,
    steel,
  );
  const carrier = plate(
    0.155,
    -0.26,
    -1.06,
    0.143,
    0.06,
    [[6, 0.099, 0.02]],
    0.013,
    oxide,
  );
  const bolts = [];
  for (let i = 0; i < 10; i++) {
    let a = ((i + 0.5) * Math.PI) / 5;
    bolts.push(
      new T.CylinderGeometry(0.011, 0.011, 0.022, 8)
        .rotateZ(Math.PI / 2)
        .translate(
          0.164,
          Math.sin(a) * 0.136 - 0.26,
          Math.cos(a) * 0.136 - 1.06,
        ),
    );
  }
  const studs = add(mergeGeometries(bolts), copper, 0, 0, 0);
  let outline = new T.Shape();
  outline.moveTo(-0.06, -0.03);
  for (let [x, y] of [
    [-0.044, -0.054],
    [0.044, -0.054],
    [0.06, -0.03],
    [0.055, 0.018],
    [0.032, 0.039],
    [-0.032, 0.039],
    [-0.055, 0.018],
  ])
    outline.lineTo(x, y);
  let jaw = add(
    new T.ExtrudeGeometry(outline, {
      depth: 0.045,
      bevelSegments: 4,
      bevelSize: 0.009,
      bevelThickness: 0.008,
    }).rotateY(Math.PI / 2),
    metal(0xc93c14),
    0.14,
    -0.082,
    -0.931,
  );
  jaw.rotation.x = 0.61;
  for (let i of [-1, 1])
    add(
      new T.CylinderGeometry(0.021, 0.021, 0.014, 24).rotateZ(Math.PI / 2),
      oxide,
      0.192,
      -0.082 + i * 0.018,
      -0.931 - i * 0.026,
    );
  const sprocket = plate(
    -0.16,
    -0.26,
    1.015,
    0.182,
    0.067,
    [[8, 0.123, 0.029]],
    0.014,
    steel,
  );
  plate(-0.16, -0.26, 0.285, 0.104, 0.035, [[6, 0.074, 0.014]], 0.014, oxide);
  const chain = [];
  for (let i = 0; i < 32; i++) {
    for (let s of [-1, 1])
      chain.push([
        0.285 + (i * 0.73) / 32,
        -0.26 + s * (0.104 + (i * 0.078) / 32),
        s * 0.106,
      ]);
  }
  for (let [n, z, r, start] of [
    [25, 1.015, 0.182, 0],
    [14, 0.285, 0.104, Math.PI],
  ])
    for (let i = 0; i < n; i++) {
      let a = start + (i * Math.PI) / n;
      chain.push([z + r * Math.sin(a), -0.26 + r * Math.cos(a), -a]);
    }
  const links = add(
    mergeGeometries(
      chain.map(([z, y, a]) =>
        new T.BoxGeometry(0.018, 0.021, 0.024)
          .rotateX(-a)
          .translate(-0.153, y, z),
      ),
    ),
    oxide,
    0,
    0,
    0,
  );
  const pins = add(
    mergeGeometries(
      chain.map(([z, y]) =>
        new T.CylinderGeometry(0.007, 0.007, 0.025, 10)
          .rotateZ(Math.PI / 2)
          .translate(-0.153, y, z),
      ),
    ),
    copper,
    0,
    0,
    0,
  );
  return { cup, bulb, seal, rotor, carrier, studs, sprocket, links, pins };
}
