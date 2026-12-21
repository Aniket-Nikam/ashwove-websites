import { drafting } from "./drafting";
import { section, drive, livery } from "./mechanics";
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { kit } from "./assembly";
export async function start({ C, F, dots, motion, get, dismiss, failed, go }) {
  const canvas = document.querySelector("canvas"),
    scene = new T.Scene(),
    cam = new T.PerspectiveCamera(30, 1, 0.02, 50),
    v = T.Vector3;
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  renderer.toneMapping = T.ACESFilmicToneMapping;
  const [hdr, { scene: bike }] = await Promise.all([
    new HDRLoader().loadAsync("/studio.hdr"),
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync("/bike.glb"),
  ]);
  hdr.mapping = T.EquirectangularReflectionMapping;
  scene.environment = hdr;
  scene.environmentIntensity = 1.6;
  scene.add(bike);
  const part = (k) => bike.getObjectByName(k);
  const key = new T.DirectionalLight(0xfff2df, 3),
    rim = new T.DirectionalLight(0xd4eaff, 5);
  key.position.set(3, 5, -2);
  rim.position.set(-4, 2, 2);
  scene.add(key, rim);
  const paint = new T.MeshStandardMaterial({
    color: 0xe53b11,
    metalness: 0.42,
    roughness: 0.24,
  });
  part("paint").traverse((o) => {
    if (o.isMesh) o.material = paint;
  });
  function shade(z, w, d, alpha) {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const ctx = c.getContext("2d"),
      g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "black");
    g.addColorStop(1, "transparent");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const s = new T.Mesh(
      new T.PlaneGeometry(w, d),
      new T.MeshBasicMaterial({
        map: new T.CanvasTexture(c),
        transparent: true,
        opacity: alpha,
        depthWrite: false,
      }),
    );
    s.rotation.x = -Math.PI / 2;
    s.position.set(0, -0.789, z);
    scene.add(s);
  }
  shade(0, 2, 4.6, 0.94);
  shade(1.01, 0.6, 1, 1);
  shade(-1.055, 0.6, 1, 1);
  const parts = kit(scene);
  const hub = new T.Group();
  hub.position.set(0.018, -0.26, -1.06);
  scene.add(hub);
  scene.updateMatrixWorld();
  for (const o of [part("front"), parts.rotor, parts.carrier, parts.studs])
    hub.attach(o);
  bike.traverse((o) => {
    if (o.isMesh) {
      let m = o.material;
      if (m.name === "SoftBlack" || m.name === "Glossy_Black") {
        m.color.set(0x373b40);
        m.map = null;
        m.metalness = 0.67;
        m.roughness = 0.37;
      }
      if (m.name === "Chrome") {
        m.metalness = 0.82;
        m.roughness = 0.26;
      }
      if (m.name === "Front_Lamp") {
        m.transparent = true;
        m.opacity = 0.6;
        m.side = T.DoubleSide;
      }
    }
  });
  for (const k of ["fin", "ring", "fork"])
    part(k).traverse((o) => {
      if (o.isMesh) {
        o.material = o.material.clone();
        o.material.color.set(0x888783);
      }
    });
  const moveEngine = section(scene, bike);
  await livery(part("paint"), paint);
  const turn = drive(
    scene,
    part("rear"),
    parts.sprocket,
    parts.small,
    parts.oxide,
    parts.copper,
  );
  const disc = new T.Group();
  hub.add(disc);
  for (const o of [parts.rotor, parts.carrier, parts.studs]) disc.attach(o);
  const drawPlate = drafting(document.querySelector("#stage"));
  const dial = document.querySelector("#dial");
  dial.oninput = () => wake();
  let phase = 0,
    travel = 0,
    phaseStart = 0,
    travelStart = 0;
  const lensZ = part("lens").position.z,
    ringZ = part("ring").position.z;
  const tags = document.querySelector("#tags"),
    intro = document.querySelector("#intro");
  const ray = new T.Raycaster();
  let press;
  canvas.addEventListener("pointerdown", (e) => (press = e.clientX));
  canvas.addEventListener("pointerup", (e) => {
    if (get().index || Math.abs(press - e.clientX) > 5) return;
    ray.setFromCamera(
      {
        x: (e.clientX / innerWidth) * 2 - 1,
        y: 1 - (e.clientY / innerHeight) * 2,
      },
      cam,
    );
    const hit = ray.intersectObjects([
      bike,
      hub,
      parts.rotor,
      parts.sprocket,
      parts.clampGroup,
      parts.bulb,
    ])[0];
    if (!hit) return;
    const p = hit.point;
    const dist = C.slice(1, 9).map((c) => p.distanceTo(new v(...c[5])));
    go(dist.indexOf(Math.min(...dist)) + 1);
  });
  const lamp = new T.PointLight(0xffd599, 0, 1.3),
    sweep = new T.PointLight(0xffead5, 0, 2);
  lamp.position.set(-0.04, 0.53, -0.94);
  scene.add(lamp, sweep);
  const timing = [];
  let frame = 0,
    previous = 0,
    ignitionTime = 0,
    current = -1,
    from,
    pose,
    begin = 0,
    drag = 0,
    down,
    dirty = true;
  const reduced = () => motion.matches;
  function wake() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function resize() {
    cam.aspect = innerWidth / innerHeight;
    renderer.setPixelRatio(
      Math.min(
        devicePixelRatio,
        1.6,
        Math.sqrt(2100000 / (innerWidth * innerHeight)),
      ),
    );
    renderer.setSize(innerWidth, innerHeight);
    dirty = true;
    wake();
  }
  addEventListener("resize", resize);
  resize();
  canvas.onpointerdown = (e) => {
    down = [e.clientX, drag];
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (down) {
      drag = T.MathUtils.clamp(
        down[1] + (e.clientX - down[0]) * 0.003,
        -0.52,
        0.52,
      );
      wake();
    }
  };
  canvas.onpointerup = canvas.onpointercancel = () => (down = null);
  const ease = (t) => t * t * (3 - 2 * t),
    clamp = (t) => Math.max(0, Math.min(t, 1));
  function project(el, p) {
    const q = new v(...p).project(cam);
    el.style.left = (q.x + 1) * 50 + "%";
    el.style.top = (1 - q.y) * 50 + "%";
  }
  function draw(now) {
    frame = 0;
    let { index: i, finish, skip } = get(),
      phone = innerWidth <= 760;
    if (previous && !skip) ignitionTime += Math.min(70, now - previous);
    if (timing.length < 10 && previous && now - previous < 170)
      timing.push(now - previous);
    const dt = Math.max(0, Math.min(65, now - previous)) / 1000;
    previous = now;
    if (
      timing.length === 10 &&
      timing.reduce((a, b) => a + b) > 360 &&
      renderer.getPixelRatio() > 0.85
    ) {
      renderer.setPixelRatio(0.85);
      timing.push(0);
    }
    const [, target, a, h, height, anchor, label] = C[i],
      inspect = i > 0 && i <= 10;
    let distance =
      Math.max(
        height,
        (i === 0 || i === 12
          ? phone
            ? 3.32
            : 3.61
          : i === 9
            ? phone
              ? 1.13
              : 1.54
            : i === 10
              ? 2.25
              : i === 2
                ? 1.32
                : i === 5
                  ? 1.45
                  : height * (phone ? 1.09 : 1.3)) / cam.aspect,
      ) /
      (2 * Math.tan(Math.PI / 12));
    let dest = [
      ...target,
      a,
      h,
      distance,
      i === 9 ? 1 : 0,
      i === 2 ? 1 : 0,
      phone
        ? 0
        : inspect
          ? i === 9
            ? 0.14
            : 0.165
          : i === 12
            ? -0.245
            : -0.023,
      phone ? (inspect ? -0.146 : i === 0 ? 0.035 : 0) : 0,
    ];
    if (!phone && [2, 5, 7].includes(i)) dest[8] = -0.184;
    if (i === 5 && !phone && cam.aspect < 1.3) {
      dest[5] *= 1.32;
      dest[8] = -0.2;
    }
    if (i === 12 && !phone) {
      dest[5] *= Math.max(1.38, 1.98 / cam.aspect);
      dest[8] = -0.254;
    }
    dest.push(i === 1 ? 1 : 0, i === 4 ? 1 : 0);
    if (i === 4) dest[11] = current === 4 ? dial.value / 100 : 1;
    if (i === 9) dest[6] = current === 9 ? dial.value / 100 : 1;
    if (current !== i || dirty) {
      from = pose ? pose.slice() : dest;
      if (pose) from[3] += drag;
      if (current !== i) {
        phaseStart = phase;
        travelStart = travel;
        dial.value = [4, 9].includes(i) ? 100 : 0;
      }
      begin = now;
      drag = 0;
      if (current === i || current === -1) begin -= 2000;
      current = i;
      dirty = false;
      tags.replaceChildren();
      for (const s of i === 9
        ? ["01 Shell", "02 Bulb", "03 Mirror", "04 Ring", "05 Seal", "06 Lens"]
        : i === 4
          ? ["Caliper", "Disc", "Pad"]
          : label
            ? [label]
            : []) {
        let el = document.createElement("span");
        el.textContent = s;
        tags.append(el);
      }
    }
    let t = reduced()
        ? 1
        : clamp(
            (now - begin) /
              ([1, 4, 9].includes(i) ? 1650 : [5, 7].includes(i) ? 1480 : 1040),
          ),
      u = ease(t);
    let ignition = skip || reduced() ? 1 : clamp(ignitionTime / 2850);
    if (ignition === 1 && !skip) dismiss();
    pose = dest.map(
      (x, k) =>
        from[k] +
        (k === 3
          ? Math.atan2(Math.sin(x - from[k]), Math.cos(x - from[k]))
          : x - from[k]) *
          u,
    );
    let [x, y, z, yaw, pitch, r, split, breath, dx, dy] = pose;
    // Pull back on long transfers before diving into the next assembly.
    const arc = Math.sin(Math.PI * u);
    const separation = Math.hypot(
      ...dest.slice(0, 3).map((p, k) => p - from[k]),
    );
    r += arc * separation * 1.07;
    pitch += arc * separation * 0.22;
    const sweepTime = ease(clamp((pose[11] - 0.24) / 0.76));
    const brake = sweepTime;
    const lift = ease(clamp(brake * 2.7));
    const lateral = ease(clamp((brake - 0.35) / 0.65));
    parts.clampGroup.position.set(0.46 * lateral, 0.126 * lift, 0.092 * lift);
    parts.pads.forEach((p, j) =>
      p.position.set(
        0.164 + (j ? 1 : -1) * (0.012 + 0.083 * lateral) + 0.21 * lateral,
        -0.082 + 0.126 * lift,
        -0.931 + 0.092 * lift,
      ),
    );
    disc.position.x = 0.21 * lateral;
    hub.rotation.x = -Math.PI * 2 * ease(clamp(pose[11] * 3.2));
    const manual = dial.dataset.manual === "yes";
    if (i === 1) {
      if (manual) phase = (dial.value * Math.PI) / 50;
      else if (!reduced() && phase - phaseStart < Math.PI * 4) {
        phase += dt * 3.2;
        dial.value = ((phase * 50) / Math.PI) % 100;
        wake();
      }
    }
    if (i === 5) {
      if (manual) travel = dial.value * 0.00182 * Math.PI * 2;
      else if (!reduced() && travel - travelStart < 1.15) {
        travel += dt * 0.2;
        dial.value = (travel / (0.00182 * Math.PI * 2)) % 100;
        wake();
      }
    }
    const pin = moveEngine(ease(clamp((pose[10] - 0.34) / 0.66)), phase);
    turn(travel);
    const brakeTags = [
      [0.192 + 0.46 * lateral, -0.082 + 0.126 * lift, -0.931 + 0.092 * lift],
      [0.166 + 0.21 * lateral, -0.32, -1.24],
      parts.pads[1].position.toArray(),
    ];

    let flash = Math.sin(Math.PI * clamp((ignition - 0.12) * 3.5));
    lamp.intensity = 1.3 * flash;
    part("lens").traverse((o) => {
      if (o.isMesh)
        o.material.emissive.setRGB(14 * flash, 10 * flash, 6 * flash);
    });
    document.querySelector("#dots").style.opacity = clamp(
      (ignition - 0.86) / 0.14,
    );
    intro.style.setProperty("--ignition", ignition);
    sweep.position.set(0.62, 0.59 - ignition * 0.86, ignition * 3 - 1.7);
    sweep.intensity = 3 * Math.sin(ignition * Math.PI);
    renderer.toneMappingExposure =
      0.055 + 0.85 * ease(clamp((ignition - 0.16) / 0.79));
    intro.style.background =
      "rgba(8,9,10," + 0.98 * (1 - ease(clamp(ignition * 3.1))) + ")";
    document.querySelector("#cover").style.opacity = clamp(
      (ignition - 0.3) * 2,
    );
    let start = 1 - ease(ignition);
    yaw += drag + start * 0.92 + split * 0.08 * Math.sin(t * Math.PI);
    r *= 1 - 0.52 * start;
    y += 0.38 * start;
    if (i === 2) {
      z += 0.27 * Math.sin(Math.PI * t) * -1;
    }
    const center = new v(x, y, z);
    cam.position
      .set(
        Math.cos(yaw) * Math.cos(pitch),
        Math.sin(pitch),
        -Math.sin(yaw) * Math.cos(pitch),
      )
      .multiplyScalar(r)
      .add(center);
    cam.lookAt(center);
    cam.setViewOffset(
      innerWidth,
      innerHeight,
      -dx * innerWidth,
      -dy * innerHeight,
      innerWidth,
      innerHeight,
    );
    const step = (j) => ease(clamp(split * 1.55 - j * 0.11));
    part("lens").position.z = lensZ - 0.68 * step(0);
    parts.cup.position.z = -0.745 - 0.28 * step(3);
    parts.bulb.position.z = -0.784 - 0.15 * step(4);
    parts.seal.position.z = -0.807 - 0.54 * step(1);
    part("ring").position.z = ringZ - 0.43 * step(2);
    const [, color, metal, rough] = F[finish];
    const mix = reduced() ? 1 : 0.18;
    const endColor = new T.Color(color);
    paint.color.lerp(endColor, mix);
    paint.metalness += (metal - paint.metalness) * mix;
    paint.roughness += (rough - paint.roughness) * mix;
    if (
      Math.abs(paint.color.r - endColor.r) +
        Math.abs(paint.color.g - endColor.g) +
        Math.abs(paint.color.b - endColor.b) >
      0.001
    )
      wake();
    part("pipe").traverse((o) => {
      if (o.isMesh) {
        if (!o.userData.own) {
          o.material = o.material.clone();
          o.userData.own = true;
        }
        o.material.emissive.setRGB(
          (0.07 + 0.3 * arc) * breath,
          (0.014 + 0.06 * arc) * breath,
          0.01 * breath,
        );
      }
    });
    if ([2, 7, 8, 10].includes(i)) {
      const passes = clamp((now - begin) / 2150);
      if (passes < 1 && !reduced()) {
        sweep.position.set(
          i === 7 ? -0.1 : 0.43,
          i === 7 ? 0.88 : i === 2 ? -0.29 : 0.7,
          i === 7 ? -0.68 : passes * 1.44 - 0.92,
        );
        sweep.intensity = (i === 7 ? 0.18 : 0.84) * Math.sin(passes * Math.PI);
        wake();
      }
    }
    scene.environmentIntensity = 1.02 + split * 0.6;
    key.position.set(3, 4, Math.sin(yaw) * -3);
    document.documentElement.style.setProperty(
      "--reveal",
      ease(clamp((ignition - 0.26) / 0.67)),
    );
    drawPlate(cam, i, t, lateral, phase);
    renderer.render(scene, cam);
    if (!skip && ignitionTime === 0) previous = performance.now();
    if (!i)
      dots.forEach((el, j) =>
        project(el, j === 7 ? [0.14, 0.52, -0.007] : C[j + 1][5]),
      );
    tags.style.opacity =
      clamp((t - 0.68) * 4) *
      (i === 9
        ? clamp((split - 0.82) * 6)
        : i === 4
          ? clamp((brake - 0.62) * 3)
          : 1);
    Array.from(tags.children).forEach((el, j) =>
      project(
        el,
        i === 9
          ? [-0.036, 0.527, [-0.74, -0.934, -1.025, -1.216, -1.347, -1.5][j]]
          : i === 1
            ? pin
            : i === 4
              ? brakeTags[j]
              : anchor,
      ),
    );
    document.body.dataset.ready = "yes";
    document.body.dataset.settled = t === 1 && ignition === 1 ? i : "";
    if (t < 1 || ignition < 1) wake();
  }
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    cancelAnimationFrame(frame);
    failed();
  });
  canvas.addEventListener("webglcontextrestored", () => {
    document.body.classList.remove("failed");
    document.querySelector("#error").hidden = true;
    frame = 0;
    wake();
  });
  addEventListener("pagehide", (e) => {
    if (!e.persisted) {
      scene.traverse((o) => {
        o.geometry?.dispose();
        o.material?.dispose();
      });
      hdr.dispose();
      renderer.dispose();
    }
  });
  return wake;
}
