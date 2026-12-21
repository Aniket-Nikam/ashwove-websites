import * as T from "three";
// A section through the engine. Only the donor's external castings are cut.
export function section(scene, bike) {
  const amount = { value: 0 };
  bike.traverse((o) => {
    if (!o.isMesh) return;
    o.material.onBeforeCompile = (shader) => {
      shader.uniforms.section = amount;
      shader.vertexShader =
        "varying vec3 positionInShop;\n" +
        shader.vertexShader.replace(
          "#include <project_vertex>",
          "#include <project_vertex>\npositionInShop=(modelMatrix*vec4(transformed,1.)).xyz;",
        );
      shader.fragmentShader =
        "uniform float section;varying vec3 positionInShop;\n" +
        shader.fragmentShader.replace(
          "#include <color_fragment>",
          `#include <color_fragment>
 if(section>0. && positionInShop.x>-.095){
 vec2 point=positionInShop.zy-vec2(-.135,-.035);
 float edge=min(length(point+vec2(0.,.128))-.148*section,
 length(vec2(point.x+clamp(point.y+.128,0.,.31)*.09,point.y-clamp(point.y,-.128,.214)))-.093*section);
 if(edge<0.) discard;
 if(edge<.004)diffuseColor.rgb=vec3(1.,.13,.016);
 }`,
        );
    };
  });
  const engine = new T.Group();
  scene.add(engine);
  engine.position.set(0, -0.163, -0.135);
  engine.rotation.x = -0.09;
  const metal = new T.MeshStandardMaterial({
    color: 0xb9b6ac,
    metalness: 0.75,
    roughness: 0.28,
  });
  const dark = metal.clone();
  dark.color.set(0x363333);
  const hot = metal.clone();
  hot.color.set(0xe04b17);
  hot.metalness = 0.46;
  const brass = metal.clone();
  brass.color.set(0xc48643);
  function cylinder(parent, r, d, m, x = 0, y = 0, z = 0, axis = false) {
    let o = new T.Mesh(new T.CylinderGeometry(r, r, d, 64), m);
    o.position.set(x, y, z);
    if (axis) o.rotation.z = -Math.PI / 2;
    parent.add(o);
    return o;
  }
  const crank = new T.Group(),
    piston = new T.Group();
  engine.add(crank, piston);
  cylinder(crank, 0.119, 0.034, dark, -0.045, 0, 0, true);
  cylinder(crank, 0.104, 0.01, metal, -0.022, 0, 0, true);
  for (let i = 0; i < 6; i++) {
    let a = (i * Math.PI) / 3;
    const y = 0.077 * Math.cos(a),
      z = 0.077 * Math.sin(a);
    cylinder(crank, 0.018, 0.012, dark, -0.019, y, z, true);
    cylinder(crank, 0.012, 0.013, brass, -0.017, y, z, true);
  }
  cylinder(crank, 0.035, 0.058, brass, 0.003, 0.073, 0, true);
  cylinder(crank, 0.023, 0.046, dark, 0.013, 0.073, 0, true);
  cylinder(crank, 0.014, 0.05, metal, 0.015, 0.073, 0, true);
  cylinder(crank, 0.034, 0.029, dark, 0, 0, 0, true);
  cylinder(crank, 0.024, 0.038, metal, 0, 0, 0, true);
  cylinder(crank, 0.014, 0.042, dark, 0, 0, 0, true);
  const rod = new T.Mesh(new T.BoxGeometry(0.024, 0.221, 0.037), brass);
  engine.add(rod);
  cylinder(piston, 0.078, 0.099, metal);
  cylinder(piston, 0.079, 0.009, hot, 0, 0.048);
  for (let y of [0.011, 0.024, 0.037])
    cylinder(piston, 0.079, 0.006, dark, 0, y);
  cylinder(piston, 0.018, 0.159, dark, 0, -0.018, 0, true);
  cylinder(piston, 0.01, 0.162, brass, 0, -0.018, 0, true);
  const glow = new T.PointLight(0xffb059, 0, 0.46);
  engine.add(glow);
  glow.position.set(0.156, 0.16, 0.06);
  return (open, phase) => {
    amount.value = open;
    engine.visible = open > 0.02;
    glow.intensity = 0.029 * open;
    crank.rotation.x = phase;
    const z = 0.073 * Math.sin(phase),
      y = 0.073 * Math.cos(phase),
      height = Math.sqrt(0.221 ** 2 - z * z);
    rod.position.set(0, y + height / 2, z / 2);
    rod.rotation.x = Math.atan2(-z, height);
    piston.position.y = y + height + 0.018;
    return [
      0.081,
      piston.position.y - 0.159,
      -0.135 - 0.09 * piston.position.y,
    ];
  };
}

// A continuous chain path with external tangent spans between unequal sprockets.
export function drive(scene, rear, large, small, oxide, brass) {
  const wheel = new T.Group();
  scene.add(wheel);
  wheel.position.set(0.018, -0.26, 1.015);
  wheel.attach(rear);
  wheel.attach(large);
  const a = 0.104,
    b = 0.182,
    d = 0.73,
    delta = Math.asin((b - a) / d),
    span = d * Math.cos(delta),
    arc = b * (Math.PI + 2 * delta);
  const length = 2 * span + arc + a * (Math.PI - 2 * delta);
  const N = 104,
    block = new T.InstancedMesh(
      new T.BoxGeometry(0.023, 0.019, (length / N) * 0.98),
      oxide,
      N,
    );
  const pin = new T.InstancedMesh(
    new T.CylinderGeometry(0.0065, 0.0065, 0.032, 12).rotateZ(Math.PI / 2),
    brass,
    N,
  );
  scene.add(block, pin);
  const tmp = new T.Object3D();
  let last = -1;
  return (distance) => {
    if (distance === last) return;
    last = distance;
    wheel.rotation.x = distance / b;
    small.rotation.x = distance / a;
    for (let i = 0; i < N; i++) {
      let s = ((i * length) / N + distance) % length,
        y,
        z,
        theta;
      if (s < span) {
        theta = -delta;
        y = a * Math.cos(delta) + s * Math.sin(delta);
        z = -a * Math.sin(delta) + s * Math.cos(delta);
      } else if (s < span + arc) {
        theta = (s - span) / b - delta;
        y = b * Math.cos(theta);
        z = d + b * Math.sin(theta);
      } else if (s < 2 * span + arc) {
        s -= span + arc;
        theta = Math.PI + delta;
        y = -b * Math.cos(delta) + s * Math.sin(delta);
        z = d - b * Math.sin(delta) - s * Math.cos(delta);
      } else {
        theta = Math.PI + delta + (s - 2 * span - arc) / a;
        y = a * Math.cos(theta);
        z = a * Math.sin(theta);
      }
      tmp.position.set(-0.153, y - 0.26, z + 0.285);
      tmp.rotation.x = theta;
      tmp.updateMatrix();
      block.setMatrixAt(i, tmp.matrix);
      pin.setMatrixAt(i, tmp.matrix);
    }
    block.instanceMatrix.needsUpdate = pin.instanceMatrix.needsUpdate = true;
  };
}

// Project the shop lettering onto the curved tank sides, independent of author UVs.
export async function livery(mesh, paint) {
  await document.fonts.load("90px Anton");
  const plate = document.createElement("canvas");
  plate.width = 1024;
  plate.height = 512;
  const g = plate.getContext("2d");
  g.fillStyle = "#181819";
  g.fillRect(0, 340, 1024, 46);
  g.fillStyle = "#f5ecd7";
  g.fillRect(0, 352, 1024, 7);
  g.fillRect(0, 370, 1024, 3);
  g.translate(515, 294);
  g.transform(1, 0, -0.19, 1, 0, 0);
  g.font = "148px Anton";
  g.textAlign = "center";
  g.fillStyle = "#181819";
  g.fillText("KŌDO", 0, 0);
  g.lineWidth = 3;
  g.strokeStyle = "#181819";
  g.strokeText("KŌDO", -5, -5);
  g.fillStyle = "#fff1da";
  g.fillText("KŌDO", -5, -5);
  const tex = new T.CanvasTexture(plate);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  mesh.updateWorldMatrix(true, true);
  mesh.traverse((o) => {
    if (!o.isMesh) return;
    const p = o.geometry.attributes.position,
      uv = [];
    for (let j = 0; j < p.count; j++) {
      const v = new T.Vector3()
        .fromBufferAttribute(p, j)
        .applyMatrix4(o.matrixWorld);
      uv.push(
        v.z > 0.23
          ? -0.5
          : 0.5 - ((v.z + 0.195) * (v.x > -0.03 ? 1 : -1)) / 0.82,
        (v.y - 0.265) / 0.41,
      );
    }
    o.geometry.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  });
  paint.map = tex;
  paint.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      "#include <map_fragment>",
      "vec4 ink=texture2D(map,vMapUv);diffuseColor.rgb=mix(diffuseColor.rgb,ink.rgb,ink.a);",
    );
  };
}
