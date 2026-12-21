import * as T from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { reduced, small } from "../shared";
export function floatingPiano(host: HTMLElement, lost: () => void) {
	const r = new T.WebGLRenderer({ alpha: true, antialias: true });
	host.append(r.domElement);
	r.domElement.addEventListener("webglcontextlost", lost);
	const scene = new T.Scene(),
		camera = new T.PerspectiveCamera(41, 1, 0.1, 100);
	const pmrem = new T.PMREMGenerator(r),
		room = new RoomEnvironment();
	scene.environment = pmrem.fromScene(room, 0.03, 1, 100, { size: 64 }).texture;
	pmrem.dispose();
	room.dispose();
	scene.environmentIntensity = 0.54;
	scene.environmentRotation.y = 1.52;
	const piano = new T.Group();
	scene.add(piano);
	const key = new T.DirectionalLight(0xffe5c4, 1.85);
	key.position.set(-4, 5, 4);
	scene.add(key, new T.HemisphereLight(0xf1efff, 0xa8b5fc, 0.8));
	const mat = (color: number, metalness = 0, roughness = 0.4) =>
		new T.MeshStandardMaterial({ color, metalness, roughness });
	const lacquer = mat(0x171427, 0.32, 0.18),
		brass = mat(0xe5a461, 0.78, 0.25),
		ivory = mat(0xfff1ca),
		red = mat(0x9c3128);
	function place(
		g: T.BufferGeometry,
		m: T.Material,
		x: number,
		y: number,
		z: number,
		parent: T.Object3D = piano,
	) {
		const v = new T.Mesh(g, m);
		parent.add(v);
		v.position.set(x, y, z);
		return v;
	}
	const box = (
		m: T.Material,
		x: number,
		y: number,
		z: number,
		w: number,
		h: number,
		d: number,
	) => place(new T.BoxGeometry(w, h, d), m, x, y, z);
	const post = (
		m: T.Material,
		x: number,
		y: number,
		z: number,
		r: number,
		b: number,
		h: number,
	) => place(new T.CylinderGeometry(r, b, h, 28), m, x, y, z);
	function rod(
		a: number[],
		b: number[],
		w: number,
		m = brass,
		parent: T.Object3D = piano,
	) {
		const p = new T.Vector3(...a),
			q = new T.Vector3(...b),
			mid = p.clone().lerp(q, 0.5);
		const v = place(
			new T.CylinderGeometry(w, w, p.distanceTo(q), 10),
			m,
			mid.x,
			mid.y,
			mid.z,
			parent,
		);
		v.quaternion.setFromUnitVectors(
			new T.Vector3(0, 1, 0),
			q.sub(p).normalize(),
		);
		return v;
	}
	const outline = new T.Shape();
	outline.moveTo(-2, -2.3);
	outline.lineTo(2, -2.3);
	outline.lineTo(2, -0.95);
	outline.bezierCurveTo(1.94, 0.43, 0.44, -0.05, 0.28, 1.74);
	outline.bezierCurveTo(0.14, 3.77, -2, 3.3, -2, 2.1);
	outline.closePath();
	const cut = (m: T.Material, y: number, h: number) => {
		const v = place(
			new T.ExtrudeGeometry(outline, {
				depth: h,
				bevelThickness: 0.027,
				bevelSize: 0.024,
				bevelSegments: 3,
				curveSegments: 24,
			}),
			m,
			0,
			y,
			0,
		);
		v.rotation.x = -Math.PI / 2;
		return v;
	};
	cut(lacquer, -0.5, 0.69);
	cut(mat(0x743721, 0.18), 0.194, 0.012);
	const lid = cut(lacquer, 0.26, 0.09);
	lid.geometry.translate(2, 0, 0);
	lid.position.x = -2;
	lid.rotation.order = "ZXY";
	lid.rotation.z = 0.47;
	rod([1.63, 0.25, 1.69], [1.35, 1.955, 1.69], 0.036);
	// Tuning pins, felt and bridge share the static material batches.
	const wire = mat(0xefcc8a, 0.72, 0.23);
	const frameGold = mat(0xbe792d, 0.63, 0.32);
	box(red, 0, 0.245, 1.91, 3.69, 0.019, 0.077);
	box(frameGold, 0, 0.249, 2.129, 3.72, 0.035, 0.19);
	for (let j = 0; j < 62; j++) {
		const x = j * 0.057 - 1.74;
		const z = 2.08 + 0.063 * (j % 2);
		const tail = 0.88 - 3.1 / (1 + Math.exp(3.1 * (x + 0.1)));
		rod([x, 0.275, z], [x, 0.263, tail], j < 19 ? 0.009 : 0.0048, wire);
		post(lacquer, x, 0.277, z, 0.012, 0.014, 0.046);
		if (j % 2 === 0) post(brass, x, 0.269, tail, 0.017, 0.017, 0.029);
	}
	for (const [x, z] of [
		[-1.84, -2],
		[-0.84, -1.94],
		[0.19, -0.49],
		[1.02, 0.64],
		[1.85, 1.14],
	]) {
		rod([x, 0.29, 2.18], [x - 0.06, 0.29, z], 0.04, frameGold);
		post(brass, x, 0.312, 2.13, 0.048, 0.045, 0.023);
	}
	for (const x of [-1.33, -0.33, 0.61, 1.44]) {
		post(lacquer, x, 0.253, 1.59, 0.094, 0.094, 0.015);
		place(
			new T.TorusGeometry(0.097, 0.013, 6, 22),
			frameGold,
			x,
			0.267,
			1.59,
		).rotation.x = Math.PI / 2;
	}
	box(lacquer, 0, -0.39, 2.68, 4.05, 0.25, 0.81);
	box(brass, 0, -0.292, 3.086, 4.03, 0.005, 0.006);
	box(lacquer, 0, 0.025, 2.336, 3.94, 0.4, 0.074);
	box(red, 0, -0.165, 2.389, 3.93, 0.042, 0.031);
	box(brass, 0, -0.124, 2.375, 3.9, 0.003, 0.004);
	box(brass, 0, -0.117, 2.375, 3.9, 0.001, 0.004);
	box(mat(0x300d1a), 0, -0.239, 2.703, 3.92, 0.022, 0.714);
	const levers: {
		mesh: T.Object3D;
		slot: number;
		black: boolean;
		x: number;
		at: number;
		held: boolean;
	}[] = [];
	const whiteKey = new RoundedBoxGeometry(0.0728, 0.052, 0.67, 2, 0.0024);
	const ebonyKey = new RoundedBoxGeometry(0.043, 0.046, 0.397, 2, 0.0045);
	whiteKey.translate(0, -0.026, 0.335);
	ebonyKey.translate(0, 0.018, 0.1985);
	const ebony = mat(0x0a0714, 0.14, 0.36);
	// Two draw calls for the action. Every key has its own pivot and tint.
	const ebonyBank = new T.InstancedMesh(ebonyKey, ebony, 36);
	const ivoryBank = new T.InstancedMesh(whiteKey, ivory, 52);
	const neutral = new T.Color(0xffffff);
	const copperGlow = new T.Color(0xff9955);
	let b = 0;
	for (let j = 0; j < 52; j++) {
		const x = (j - 25.5) * 0.074;
		const addKey = (black: boolean) => {
			const midi = 21 + levers.length;
			const mesh = new T.Object3D();
			mesh.position.set(x + (black ? 0.037 : 0), -0.18, 2.405);
			mesh.name = "Key " + midi;
			const slot = black ? b++ : j;
			mesh.updateMatrix();
			const bank = black ? ebonyBank : ivoryBank;
			bank.setMatrixAt(slot, mesh.matrix);
			bank.setColorAt(slot, neutral);
			levers.push({
				mesh,
				slot,
				black,
				x: mesh.position.x,
				at: -1000,
				held: false,
			});
		};
		addKey(false);
		if (j < 51 && ![1, 4].includes(j % 7)) addKey(true);
	}
	for (const x of [-1.98, 1.98])
		box(lacquer, x, -0.22, 2.68, 0.147, 0.49, 0.85);
	for (const [x, z] of [
		[-1.75, 2.22],
		[1.75, 2.22],
		[-0.94, -2.17],
	]) {
		post(lacquer, x, -1.47, z, 0.157, 0.065, 1.93);
		post(brass, x, -2.38, z, 0.087, 0.09, 0.19);
		post(brass, x, -0.73, z, 0.169, 0.14, 0.05);
		place(new T.TorusGeometry(0.085, 0.039, 12, 24), brass, x, -2.54, z);
	}
	for (const x of [-0.19, 0.19]) post(lacquer, x, -1.26, 2, 0.044, 0.044, 1.7);
	box(lacquer, 0, -2.15, 2, 0.6, 0.16, 0.28);
	for (const x of [-0.14, 0, 0.14])
		box(brass, x, -2.24, 2.2, 0.08, 0.056, 0.45);

	const batches = new Map<T.Material, T.BufferGeometry[]>();
	for (const child of [...piano.children]) {
		if (!(child instanceof T.Mesh)) continue;
		child.updateMatrix();
		const geo = child.geometry.index
			? child.geometry.toNonIndexed()
			: child.geometry;
		const arr = batches.get(child.material) ?? [];
		arr.push(geo.applyMatrix4(child.matrix));
		batches.set(child.material, arr);
		piano.remove(child);
	}
	for (const [m, g] of batches) place(mergeGeometries(g), m, 0, 0, 0);
	piano.add(ebonyBank, ivoryBank);
	// The moon sits beyond the piano. Its edge measures the change of camera distance.
	const moon = place(
		new T.CircleGeometry(3.27, 128),
		new T.MeshBasicMaterial({ color: 0xffedc4 }),
		0,
		-1.18,
		-5.4,
		scene,
	);
	const score = new T.Group();
	scene.add(score);
	const copper = new T.MeshBasicMaterial({ color: 0xffcee3 });
	const curve = (x: number) =>
		new T.Vector3(
			x,
			1.13 * Math.sin(x * 0.66 - 1.35) - 1.35,
			1.1 * Math.cos(x * 0.62) - 0.25,
		);
	for (let j = -2; j <= 2; j++) {
		const line = new T.CatmullRomCurve3(
			Array.from({ length: 91 }, (_, k) => {
				const p = curve(k / 3 - 15);
				p.y += j * 0.135;
				return p;
			}),
		);
		place(
			new T.TubeGeometry(line, 200, 0.012, 5, false),
			copper,
			0,
			0,
			0,
			score,
		);
	}
	const notes: T.Group[] = [];
	for (const [j, x] of [
		-9.4, -7.5, -6.7, -5, -4.05, -3.3, 3.52, 4.9, 6.1, 7.8, 9.3,
	].entries()) {
		const v = new T.Group();
		score.add(v);
		v.position.copy(curve(x));
		v.position.y += [-0.14, 0.14, 0.27, 0][j % 4];
		v.rotation.z = 0.17 * Math.sin(x);
		const head = place(
			new T.SphereGeometry(0.121, 18, 12),
			lacquer,
			0,
			0,
			0,
			v,
		);
		head.scale.set(1.38, 0.73, 0.58);
		head.rotation.z = 0.37;
		rod([0.135, 0, 0], [0.135, 0.72, 0], 0.019, lacquer, v);
		if (j % 3 !== 0)
			place(
				new T.TubeGeometry(
					new T.CatmullRomCurve3([
						new T.Vector3(0.135, 0.71, 0),
						new T.Vector3(0.315, 0.53, 0),
						new T.Vector3(0.32, 0.34, 0),
					]),
					16,
					0.032,
					6,
					false,
				),
				lacquer,
				0,
				0,
				0,
				v,
			);
		notes.push(v);
	}
	let progress = 0,
		frame = 0,
		attack = -1e4,
		note = 0;
	let buttons: HTMLElement[] = [];
	const playable = (j: number) => levers[39 + j]; // C4 on an A0–C8 grand
	const project = (x: number, y: number, z: number) =>
		new T.Vector3(x, y, z).applyMatrix4(piano.matrixWorld).project(camera);
	function align() {
		// Project the physical key tops to accessible touch and keyboard targets.
		for (const [j, button] of buttons.entries()) {
			const { x, black } = playable(j);
			const w = black ? 0.043 : 0.074;
			const top = project(x - w / 2, black ? -0.139 : -0.18, 2.405);
			const end = project(
				x + w / 2,
				black ? -0.139 : -0.18,
				black ? 2.802 : 3.075,
			);
			const y = (1 - top.y) * 50;
			Object.assign(button.style, {
				left: (1 + top.x) * 50 + "%",
				top: y + "%",
				width: (end.x - top.x) * 50 + "%",
				height: (top.y - end.y) * 50 + "%",
			});
		}
	}
	let dirty = true;
	const moving = new Set<(typeof levers)[number]>();
	function draw(t: number) {
		frame = 0;
		const beat = reduced.matches ? 0 : Math.max(0, 1 - (t - attack) / 610);
		const p = progress,
			turn = 1 - (1 - p) ** 3;
		const aspect = camera.aspect;
		const wide = small.matches ? Math.max(16, 7.9 / aspect) : 14.6;
		const scale = small.matches ? 0.747 : 0.825;
		const width = ((small.matches ? 8 : 15) - 0.34) * 0.074;
		const height = width / aspect;
		const angle = Math.asin(
			Math.min(0.94, Math.max(0.07, (0.285 * height) / 0.67)),
		);
		const center = (small.matches ? 0.074 : 0.333) - 0.011;
		const target = new T.Vector3(
			center,
			-0.18 + 0.042 * height * Math.cos(angle),
			2.74 - 0.042 * height * Math.sin(angle),
		);
		const eye = target
			.clone()
			.add(
				new T.Vector3(0, Math.sin(angle), Math.cos(angle)).multiplyScalar(32),
			);
		const start = new T.Vector3(0, 2.35, wide);
		camera.position.copy(start.lerp(eye, p));
		const aim = new T.Vector3(0, 0.08, 0).lerp(target, p);
		camera.lookAt(aim);
		const startFrame =
			Math.tan((41 * Math.PI) / 360) * Math.hypot(wide, 2.27) * 2;
		const view = startFrame * (height / startFrame) ** (p ** 1.7);
		camera.fov =
			(2 * Math.atan(view / (2 * camera.position.distanceTo(aim))) * 180) /
			Math.PI;
		camera.updateProjectionMatrix();
		piano.scale.setScalar(scale + (1 - scale) * turn);
		piano.position.set(
			0.66 * (1 - turn),
			(-0.69 + 0.14 * Math.sin(beat * Math.PI)) * (1 - turn),
			0,
		);
		piano.rotation.y = -0.61 * (1 - turn);
		moon.position.y = -1.06 + p * 2.4;
		moon.scale.setScalar(1 + 0.026 * beat);
		score.rotation.z = -0.13 + p * 0.24;
		score.position.z = -1.4 - p * 2;
		score.scale.x = small.matches ? 0.51 : 1;
		notes.forEach((v, j) => {
			v.scale.setScalar(j === note ? 1 + beat : 1);
		});
		let active = false;
		for (const k of moving) {
			const age = t - k.at;
			const amount = k.held ? 1 : Math.max(0, Math.min(1, (270 - age) / 150));
			k.mesh.rotation.x = reduced.matches
				? 0
				: amount * (k.black ? 0.051 : 0.035);
			const bank = k.black ? ebonyBank : ivoryBank;
			k.mesh.updateMatrix();
			bank.setMatrixAt(k.slot, k.mesh.matrix);
			bank.setColorAt(
				k.slot,
				neutral
					.clone()
					.lerp(k.black ? new T.Color(24, 9, 2) : copperGlow, amount),
			);
			bank.instanceMatrix.needsUpdate = true;
			if (bank.instanceColor) bank.instanceColor.needsUpdate = true;
			if (!amount) moving.delete(k);
			if (!k.held && amount > 0) active = true;
		}
		score.visible = moon.visible = p < 0.79;
		r.render(scene, camera);
		if (dirty && p === 1) {
			align();
			dirty = false;
		}
		if (active || (beat > 0 && p < 1)) request();
	}
	function request() {
		if (!frame) frame = requestAnimationFrame(draw);
	}
	new ResizeObserver(() => {
		const w = host.clientWidth,
			h = host.clientHeight;
		if (!w || !h) return;
		camera.aspect = w / h;
		r.setPixelRatio(
			Math.min(
				devicePixelRatio,
				1.65,
				Math.max(0.8, Math.sqrt(1600000 / (w * h))),
			),
		);
		r.setSize(w, h, false);
		dirty = true;
		request();
	}).observe(host);
	return {
		update(v: number) {
			if (progress !== v) {
				progress = v;
				dirty = true;
				request();
			}
		},
		layout(v: HTMLElement[]) {
			buttons = v;
			dirty = true;
			request();
		},
		strike(j: number, held: boolean) {
			note = j % notes.length;
			attack = performance.now();
			const k = playable(j);
			k.at = attack;
			k.held = held;
			moving.add(k);
			request();
		},
		lift(j: number) {
			playable(j).held = false;
			request();
		},
		reset() {
			for (const k of levers) {
				k.held = false;
				k.at = -1000;
			}
			request();
		},
	};
}
