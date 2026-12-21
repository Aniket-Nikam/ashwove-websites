import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
export function ribbon(
	el: HTMLElement,
	hit: (n: number) => void,
	lost: () => void,
) {
	const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
	const canvas = renderer.domElement;
	el.replaceChildren(canvas);
	canvas.addEventListener("webglcontextlost", lost);
	const scene = new T.Scene(),
		cam = new T.OrthographicCamera(-5, 5, 5, -5, 0.1, 100);
	cam.position.z = 25;
	scene.add(new T.HemisphereLight(0xfffaf3, 0x988878, 1.6));
	const light = new T.DirectionalLight(0xfffafa, 2.32);
	light.position.set(-3, 6, 5);
	scene.add(light);
	const group = new T.Group();
	scene.add(group);
	const key = (color: number) =>
		new T.MeshStandardMaterial({ color, roughness: 0.34 });
	const ivory = key(0xece6d9),
		black = key(0x151518),
		red = key(0xd83512),
		gold = key(0xc89f5f);
	const geo = [
		new RoundedBoxGeometry(0.209, 1.54, 0.32, 2, 0.025),
		new RoundedBoxGeometry(0.132, 1.02, 0.24, 2, 0.023),
		new T.BoxGeometry(0.219, 0.055, 0.32),
		new T.CylinderGeometry(0.024, 0.024, 0.64, 10),
	];
	const parts: T.Mesh[] = [];
	for (let j = 0; j < 63; j++) {
		const n = 48 + [0, 2, 4, 5, 7, 9, 11][j % 7] + 12 * (Math.floor(j / 7) % 3);
		for (const k of [0, 1, 2, 3]) {
			if (k === 1 && [2, 6].includes(j % 7)) continue;
			const m = new T.Mesh(geo[k], [ivory, black, red, gold][k]);
			m.userData = { n: n + Number(k === 1), j, k };
			parts.push(m);
			group.add(m);
		}
	}
	let phase = 0,
		active: T.Mesh | undefined,
		tid = 0;
	const batch = geo.map((g, k) => {
		const inst = new T.InstancedMesh(
			g,
			[ivory, black, red, gold][k].clone(),
			63,
		);
		inst.material.color.set(0xffffff);
		inst.frustumCulled = false;
		scene.add(inst);
		return inst;
	});
	group.visible = false;
	function render() {
		batch.forEach((b) => {
			b.count = 0;
		});
		for (const m of parts) {
			const { j, k } = m.userData;
			const u = (j - 31 + (k === 1 ? 0.5 : 0)) / 31;
			const a = u * 3.92 + phase * 0.92;
			m.position.set(
				2.45 * Math.sin(a) + 1.65 * u,
				4.58 * u,
				-2.15 * Math.cos(a),
			);
			const tangent = new T.Vector3(
				9.604 * Math.cos(a) + 1.65,
				4.58,
				8.43 * Math.sin(a),
			).normalize();
			const across = new T.Vector3()
				.crossVectors(new T.Vector3(0, 0, 1), tangent)
				.normalize()
				.applyAxisAngle(tangent, 0.68 * Math.sin(a + 0.6) - 0.38);
			m.quaternion.setFromRotationMatrix(
				new T.Matrix4().makeBasis(
					tangent,
					across,
					new T.Vector3().crossVectors(tangent, across),
				),
			);
			m.scale.x =
				Math.sqrt(
					(9.604 * Math.cos(a) + 1.65) ** 2 +
						4.58 ** 2 +
						(8.43 * Math.sin(a)) ** 2,
				) /
				31 /
				0.22;
			m.scale.y = 1.65;
			if (k === 1) {
				m.translateY(0.42);
				m.translateZ(0.27);
			}
			if (k === 2) m.translateY(1.31);
			if (k === 3) m.translateY(1.86 + phase * 0.85);
			m.position.lerp(new T.Vector3(5.6 * u, 0, 0), phase * 0.37);
			if (active === m) m.translateZ(-0.105);
			m.updateMatrix();
			const b = batch[k];
			b.setMatrixAt(b.count, m.matrix);
			b.setColorAt(
				b.count++,
				active === m ? red.color : (m.material as T.MeshStandardMaterial).color,
			);
		}
		for (const b of batch) {
			b.instanceMatrix.needsUpdate = true;
			if (b.instanceColor) b.instanceColor.needsUpdate = true;
		}
		renderer.render(scene, cam);
	}
	new ResizeObserver(() => {
		const w = el.clientWidth,
			h = el.clientHeight;
		renderer.setPixelRatio(Math.min(1.5, devicePixelRatio));
		renderer.setSize(w, h, false);
		const height = Math.max(12.35, (9.9 * h) / w);
		cam.top = height / 2;
		cam.bottom = -cam.top;
		cam.right = (cam.top * w) / h;
		cam.left = -cam.right;
		cam.updateProjectionMatrix();
		render();
	}).observe(el);
	function press(m: T.Mesh) {
		active = m;
		render();
		clearTimeout(tid);
		tid = window.setTimeout(() => {
			active = undefined;
			render();
		}, 370);
	}
	let chosen = parts.find((m) => m.userData.k === 0 && m.userData.j === 28);
	document.getElementById("strike")?.addEventListener("click", () => {
		if (chosen) press(chosen);
	});
	const ray = new T.Raycaster();
	canvas.onpointerdown = (e) => {
		ray.setFromCamera(
			new T.Vector2(
				(e.offsetX / el.clientWidth) * 2 - 1,
				1 - (e.offsetY / el.clientHeight) * 2,
			),
			cam,
		);
		const m = ray.intersectObjects(parts, false)[0]?.object as T.Mesh;
		if (m) {
			hit(m.userData.n);
			chosen = m;
			press(m);
		}
	};
	let frame = 0;
	function position() {
		frame = 0;
		const v = matchMedia("(prefers-reduced-motion:reduce)").matches
			? 0
			: Math.min(1, scrollY / (innerHeight * 0.7));
		if (v !== phase) {
			phase = v;
			render();
		}
	}
	window.addEventListener("scroll", () => {
		if (!frame) frame = requestAnimationFrame(position);
	});
	new IntersectionObserver(([e]) => {
		if (e.isIntersecting) render();
	}).observe(el);
	position();
}
