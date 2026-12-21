import * as T from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { reduced, small } from "../shared";
export function floatingPiano(host: HTMLElement) {
	const r = new T.WebGLRenderer({ alpha: true, antialias: true });
	host.append(r.domElement);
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
	const key = new T.DirectionalLight(0xffe5c4, 2.6);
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
	cut(mat(0x9c4629, 0.2), 0.194, 0.012);
	const lid = cut(lacquer, 0.26, 0.09);
	lid.geometry.translate(2, 0, 0);
	lid.position.x = -2;
	lid.rotation.order = "ZXY";
	lid.rotation.z = 0.47;
	rod([1.63, 0.25, 1.69], [1.35, 1.955, 1.69], 0.036);
	for (let j = 0; j < 35; j++) {
		const x = j * 0.1 - 1.82;
		rod(
			[x, 0.25, 2.03],
			[x, 0.25, x < -0.15 ? -2.26 : x < 0.15 ? -1.1 : x < 1.1 ? 0.43 : 1.03],
			0.008,
		);
	}
	box(lacquer, 0, -0.43, 2.68, 4.05, 0.21, 0.81);
	box(brass, 0, -0.353, 3.08, 4.03, 0.025, 0.034);
	box(red, 0, -0.22, 2.376, 3.93, 0.2, 0.09);
	for (let j = 0; j < 52; j++) {
		const x = (j - 25.5) * 0.074;
		box(ivory, x, -0.244, 2.71, 0.072, 0.125, 0.73);
		if (![2, 6].includes(j % 7) && j !== 51)
			box(lacquer, x + 0.037, -0.154, 2.568, 0.044, 0.09, 0.423);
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
	for (let j = 0; j < 9; j++)
		box(brass, (j - 4) * 0.042, 0.006, 2.328, 0.023, 0.05, 0.018);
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
	function draw(t: number) {
		frame = 0;
		const beat = reduced.matches ? 0 : Math.max(0, 1 - (t - attack) / 610);
		const p = progress;
		camera.position.set(
			p * 2.4,
			2.35 + 1.6 * p,
			(small.matches ? Math.max(16, 7.9 / camera.aspect) : 14.6) - p * 5.5,
		);
		camera.lookAt(0, 0.08 - 2.3 * p, 0);
		piano.scale.setScalar((small.matches ? 0.747 : 0.825) + 0.22 * p);
		piano.position.set(
			0.66 * (1 - p),
			-0.69 + 0.14 * Math.sin(beat * Math.PI),
			0,
		);
		piano.rotation.y = -0.61 + p * 0.64;
		moon.position.y = -1.06 + p * 2.4;
		moon.scale.setScalar(1 + 0.026 * beat);
		score.rotation.z = -0.13 + p * 0.24;
		score.position.z = -1.4 + p * 4.2;
		score.scale.x = small.matches ? 0.51 : 1;
		notes.forEach((v, j) => {
			v.scale.setScalar(j === note ? 1 + beat : 1);
		});
		r.render(scene, camera);
		if (beat > 0) frame = requestAnimationFrame(draw);
	}
	const request = () => {
		if (!frame) frame = requestAnimationFrame(draw);
	};
	new ResizeObserver(() => {
		const w = host.clientWidth,
			h = host.clientHeight;
		camera.aspect = w / h;
		camera.updateProjectionMatrix();
		r.setPixelRatio(Math.min(devicePixelRatio, 1.5));
		r.setSize(w, h, false);
		request();
	}).observe(host);
	return {
		update: (v: number) => {
			if (progress !== v) {
				progress = v;
				request();
			}
		},
		note: (j: number) => {
			note = j % notes.length;
			attack = performance.now();
			request();
		},
	};
}
