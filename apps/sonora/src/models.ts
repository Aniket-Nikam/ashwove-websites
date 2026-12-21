import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
export const drums = [
	[0.49, 0.704, 0.195],
	[0.28, 0.63, 0.148],
	[0.107, 0.39, 0.102],
	[0.416, 0.29, 0.119],
	[0.69, 0.59, 0.15],
	[0.25, 0.225, 0.145],
	[0.855, 0.28, 0.139],
];
export const whites = [0, 2, 4, 5, 7, 9, 11, 12];
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
export function studio(el: HTMLElement, lost: () => void) {
	const r = new T.WebGLRenderer({ alpha: true, antialias: true });
	r.domElement.addEventListener("webglcontextlost", lost);
	el.replaceChildren(r.domElement);
	const sc = new T.Scene(),
		cam = new T.OrthographicCamera(-5, 5, 2, -2, 0.1, 70);
	cam.position.z = 30;
	const pm = new T.PMREMGenerator(r),
		room = new RoomEnvironment();
	const env = pm.fromScene(room, 0.04, 1, 100, { size: 64 });
	sc.environment = env.texture;
	sc.environmentIntensity = 0.32;
	sc.environmentRotation.y = 1.49;
	pm.dispose();
	room.dispose();
	const sun = new T.DirectionalLight(0xfff2df, 1.73);
	sun.position.set(-5, 8, 6);
	sc.add(sun, new T.HemisphereLight(0xfffaf1, 0x8b7050, 0.65));
	const root = new T.Group();
	sc.add(root);
	function material(color: number, metalness = 0, roughness = 0.4) {
		return new T.MeshStandardMaterial({ color, metalness, roughness });
	}
	function wood(base: string, grain: string) {
		const c = document.createElement("canvas");
		c.width = 1024;
		c.height = 512;
		const g = c.getContext("2d");
		if (!g) throw Error("Texture context unavailable");
		g.fillStyle = base;
		g.fillRect(0, 0, 1024, 512);
		g.strokeStyle = grain;
		for (let j = 0; j < 2800; j++) {
			const y = Math.random() * 540 - 14;
			g.globalAlpha = Math.random() * 0.27;
			g.beginPath();
			for (let x = 0; x <= 1024; x += 8)
				g.lineTo(
					x,
					y + 4 * Math.sin(y * 0.06 + x * 0.015) + Math.random() * 0.9,
				);
			g.stroke();
		}
		const map = new T.CanvasTexture(c);
		map.colorSpace = T.SRGBColorSpace;
		map.wrapS = map.wrapT = T.RepeatWrapping;
		return new T.MeshStandardMaterial({
			map,
			roughness: 0.38,
			bumpMap: map,
			bumpScale: 0.006,
		});
	}
	const steel = material(0xbab7ae, 0.95, 0.21),
		brass = material(0xcd9248, 0.84, 0.27),
		dark = material(0x100e0e, 0.12, 0.36),
		ivory = material(0xf9f5e8, 0, 0.26),
		felt = material(0xaf2715),
		jade = material(0x155956, 0.42, 0.26),
		red = material(0x9d1e13, 0.22, 0.29),
		rose = wood("#502c1e", "#160f0a"),
		spruce = wood("#f5bc69", "#8b4820");
	let pieces: T.Object3D[] = [],
		type = -1,
		side = false,
		frame = 0;
	const active = new Map<number, number>();
	function mesh(
		g: T.BufferGeometry,
		m: T.Material,
		x: number,
		y: number,
		z: number,
		parent: T.Object3D = root,
	) {
		const v = new T.Mesh(g, m);
		v.position.set(x, y, z);
		parent.add(v);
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
		a = 0.012,
		p: T.Object3D = root,
	) => mesh(new RoundedBoxGeometry(w, h, d, 1, a), m, x, y, z, p);
	function disc(
		m: T.Material,
		x: number,
		y: number,
		z: number,
		radius: number,
		depth: number,
		p: T.Object3D = root,
	) {
		const v = mesh(
			new T.CylinderGeometry(radius, radius, depth, 48),
			m,
			x,
			y,
			z,
			p,
		);
		v.rotation.x = Math.PI / 2;
		return v;
	}
	const rim = (
		m: T.Material,
		x: number,
		y: number,
		z: number,
		radius: number,
		d: number,
		p: T.Object3D = root,
	) => mesh(new T.TorusGeometry(radius, d, 8, 72), m, x, y, z, p);
	function piano() {
		box(rose, 0, 0.02, -0.38, 9.98, 2.84, 0.56, 0.08);
		box(dark, 0, 0, -0.04, 9.65, 2.55, 0.18);
		box(felt, 0, 0.91, 0.2, 9.65, 0.086, 0.12);
		box(brass, 0, 1.32, -0.04, 9.7, 0.026, 0.05);
		for (const x of [-4.88, 4.88])
			box(rose, x, 0, 0.12, 0.235, 2.74, 0.46, 0.04);
		const count = matchMedia("(max-width:800px)").matches ? 8 : 15,
			step = 9.45 / count;
		for (let j = 0; j < count; j++) {
			const n = whites[j % 7] + 12 * Math.floor(j / 7),
				x = (j - (count - 1) / 2) * step;
			pieces[n] = box(ivory, x, -0.12, 0.14, step - 0.018, 2.02, 0.25, 0.026);
			if (j < count - 1 && ![2, 6].includes(j % 7))
				pieces[n + 1] = box(
					dark,
					x + step / 2,
					0.31,
					0.39,
					step * 0.6,
					1.25,
					0.26,
					0.031,
				);
		}
	}
	function guitar(e: boolean) {
		const path = new T.Shape();
		path.moveTo(-1.62, 0);
		if (e) {
			path.bezierCurveTo(-1.53, 0.53, -2.36, 0.81, -2.14, 1.01);
			path.bezierCurveTo(-1.4, 1.15, -1, 0.58, -0.18, 0.95);
			path.bezierCurveTo(1.95, 1.98, 2.55, -1.86, 0.16, -1.04);
			path.bezierCurveTo(-1, -0.5, -1.46, -1.12, -1.91, -0.91);
			path.bezierCurveTo(-1.56, -0.71, -1.37, -0.29, -1.62, 0);
		} else {
			for (const sign of [1, -1]) {
				if (sign === 1) {
					path.bezierCurveTo(-1.62, 0.83, -1.03, 1.19, -0.45, 0.91);
					path.bezierCurveTo(0.13, 0.62, 0.22, 1.38, 1.14, 1.22);
					path.bezierCurveTo(2.18, 1.06, 2.18, -1.06, 1.14, -1.22);
				} else {
					path.bezierCurveTo(0.22, -1.38, 0.13, -0.62, -0.45, -0.91);
					path.bezierCurveTo(-1.03, -1.19, -1.62, -0.83, -1.62, 0);
				}
			}
		}
		const body = (m: T.Material, z: number, depth: number, bevel: number) =>
			mesh(
				new T.ExtrudeGeometry(path, {
					depth,
					bevelSize: bevel,
					bevelThickness: bevel,
					bevelSegments: 4,
					curveSegments: 28,
				}),
				m,
				2.42,
				0,
				z,
			);
		body(e ? red : rose, -0.52, 0.47, 0.067);
		if (!e) {
			body(ivory, -0.02, 0.03, 0.056);
			body(spruce, 0.018, 0.015, 0.04);
			disc(dark, 2.42, 0, 0.075, 0.334, 0.01);
			for (let j = 0; j < 8; j++)
				rim(
					[rose, brass, ivory, dark][j % 4],
					2.42,
					0,
					0.09,
					0.353 + j * 0.013,
					0.007,
				);
			box(rose, 3.29, 0, 0.11, 0.32, 1.08, 0.1, 0.048);
		} else {
			const guard = new T.Shape();
			guard.moveTo(-0.78, 0.36);
			guard.lineTo(0.51, 0.36);
			guard.bezierCurveTo(1.08, -0.9, 0.31, -1.05, -0.27, -0.68);
			guard.lineTo(-1.35, -0.46);
			guard.lineTo(-0.78, 0.36);
			mesh(
				new T.ExtrudeGeometry(guard, { depth: 0.01, bevelEnabled: false }),
				ivory,
				2.42,
				0,
				0.075,
			);
			for (const x of [2.06, 2.78]) {
				box(dark, x, 0, 0.123, 0.39, 0.83, 0.09, 0.025);
				box(steel, x, 0, 0.18, 0.32, 0.72, 0.05, 0.025);
				for (let j = 0; j < 6; j++)
					disc(dark, x + 0.06, (j - 2.5) * 0.107, 0.215, 0.021, 0.012);
			}
			for (const x of [3.32, 3.69])
				for (const y of [-0.47, -0.76]) {
					disc(brass, x, y, 0.16, 0.115, 0.14);
					disc(dark, x, y, 0.24, 0.08, 0.023);
					box(ivory, x + 0.03, y, 0.26, 0.08, 0.012, 0.01);
				}
			disc(steel, 1.4, 0.71, 0.12, 0.105, 0.12);
			disc(ivory, 1.36, 0.72, 0.22, 0.047, 0.12);
			box(steel, 3.42, 0, 0.14, 0.18, 0.79, 0.14);
		}
		box(rose, -0.96, 0, 0.015, 5.66, 0.562, 0.27, 0.06);
		box(dark, -0.96, 0, 0.16, 5.65, 0.538, 0.055);
		box(rose, -4.31, 0, 0.014, 1.19, 0.66, 0.19, 0.1);
		box(ivory, -3.75, 0, 0.2, 0.055, 0.57, 0.061);
		const fret = (j: number) => 3.17 - 6.92 * 2 ** (-j / 12);
		for (let j = 1; j <= 20; j++) {
			if (fret(j) > 1.89) break;
			box(steel, fret(j), 0, 0.2, 0.02, 0.545, 0.025);
			if ([3, 5, 7, 9, 12, 15, 17, 19].includes(j))
				for (const y of j === 12 ? [-0.11, 0.11] : [0])
					disc(ivory, (fret(j) + fret(j - 1)) / 2, y, 0.194, 0.038, 0.012);
		}
		box(e ? steel : ivory, 3.17, 0, 0.18, 0.068, 0.695, 0.092);
		for (let j = 0; j < 6; j++) {
			const sign = j < 3 ? 1 : -1,
				x = -4.06 - Math.min(j, 5 - j) * 0.329,
				y = (2.5 - j) * 0.107;
			disc(steel, x, 0.21 * sign, 0.16, 0.075, 0.12);
			disc(brass, x, 0.21 * sign, 0.235, 0.032, 0.056);
			box(steel, x, 0.342 * sign, 0.06, 0.041, 0.26, 0.05);
			box(ivory, x, 0.47 * sign, 0.06, 0.16, 0.095, 0.088, 0.03);
			const v = box(
				steel,
				(x - 3.75) / 2,
				(0.21 * sign + y) / 2,
				0.26,
				Math.hypot(x + 3.75, 0.21 * sign - y),
				0.012,
				0.01,
			);
			v.rotation.z = Math.atan2(y - 0.21 * sign, -3.75 - x);
			disc(e ? steel : ivory, 3.37, y, 0.22, 0.034, 0.04);
			const line = new T.Line(
				new T.BufferGeometry().setFromPoints(
					Array.from(
						{ length: 65 },
						(_, k) => new T.Vector3(-3.75 + (7.12 * k) / 64, y, 0.263),
					),
				),
				new T.LineBasicMaterial({ color: j < 3 ? 0xffe7bb : 0xfffaf0 }),
			);
			root.add(line);
			pieces[j] = line;
			box(
				j < 3 ? brass : steel,
				-0.19,
				y,
				0.25,
				7.12,
				0.019 - j * 0.002,
				0.012,
			);
		}
	}
	function kit(h: number) {
		for (const [j, [u, v, size]] of drums.entries()) {
			const x = (u - 0.5) * 10,
				y = (0.5 - v) * h,
				R = size * Math.min(10, h * 1.29, 7.55);
			const group = new T.Group();
			root.add(group);
			group.position.set(x, y, j === 0 ? -0.13 : 0);
			pieces[j] = group;
			box(steel, x, y * 0.5, -0.89, 0.056, Math.abs(y) + 1.43, 0.06);
			for (const sign of [-1, 1])
				box(
					steel,
					x + sign * 0.15,
					y * 0.5 - 0.5,
					-0.92,
					0.035,
					0.75,
					0.04,
				).rotation.z = sign * 0.45;
			if ([2, 5, 6].includes(j)) {
				const points = [
					[0, 0.19],
					[0.12, 0.2],
					[0.24, 0.08],
					[0.65, 0.014],
					[1, -0.06],
					[1, -0.09],
					[0, 0.15],
				].map(([a, b]) => new T.Vector2(a * R, b * R));
				mesh(
					new T.LatheGeometry(points, 72),
					brass,
					0,
					0,
					0.1,
					group,
				).rotation.x = Math.PI / 2;
				for (let l = 1; l < 18; l++)
					rim(
						brass,
						0,
						0,
						0.1 + (0.115 - l * 0.01) * R,
						R * (0.2 + l * 0.044),
						0.004,
						group,
					);
				disc(dark, 0, 0, 0.1 + 0.2 * R, 0.077, 0.099, group);
				disc(steel, 0, 0, 0.17 + 0.2 * R, 0.033, 0.12, group);
			} else {
				disc(j === 1 ? steel : jade, 0, 0, -0.23, R, 0.68, group);
				disc(ivory, 0, 0, 0.12, R * 0.965, 0.034, group);
				for (const z of [-0.54, 0.18]) rim(steel, 0, 0, z, R, 0.038, group);
				rim(rose, 0, 0, 0.157, R * 0.93, 0.016, group);
				for (let k = 0; k < 10; k++) {
					const a = (k * Math.PI) / 5;
					disc(
						steel,
						Math.cos(a) * R,
						Math.sin(a) * R,
						-0.09,
						0.048,
						0.63,
						group,
					);
					disc(
						dark,
						Math.cos(a) * R,
						Math.sin(a) * R,
						0.231,
						0.018,
						0.012,
						group,
					);
				}
			}
		}
	}
	function render() {
		frame = 0;
		root.rotation.x = side ? -0.52 : -0.195;
		root.rotation.y = side ? 0.12 : 0;
		for (const [j, start] of active) {
			const p = pieces[j],
				t = (performance.now() - start) / 1000,
				d = Math.max(0, 1 - t * 3);
			if (type === 0) p.rotation.x = d * 0.21;
			else if (type === 3) p.rotation.x = Math.sin(t * 48) * d * 0.28;
			else {
				const a = (p as T.Line).geometry.attributes.position;
				for (let k = 0; k < 65; k++)
					a.setY(
						k,
						(2.5 - j) * 0.107 +
							0.06 * d * Math.sin((k * Math.PI) / 64) * Math.cos(t * 115),
					);
				a.needsUpdate = true;
			}
			if (!d) active.delete(j);
		}
		r.render(sc, cam);
		if (active.size) frame = requestAnimationFrame(render);
	}
	function draw() {
		if (!frame) frame = requestAnimationFrame(render);
	}
	function build(i: number, zoom = false) {
		active.clear();
		pieces = [];
		root.traverse((o) => {
			if (o instanceof T.Mesh || o instanceof T.Line) {
				o.geometry.dispose();
				if (o instanceof T.Line) o.material.dispose();
			}
		});
		root.clear();
		type = i;
		side = false;
		const w = el.clientWidth,
			h = el.clientHeight,
			H = (10 * h) / w;
		r.setPixelRatio(Math.min(devicePixelRatio, w < 600 ? 1.65 : 1.25));
		r.setSize(w, h, false);
		cam.top = H / 2;
		cam.bottom = -H / 2;
		cam.updateProjectionMatrix();
		root.scale.set(1, 1, 1);
		root.position.set(0, 0, 0);
		if (!i) {
			piano();
			root.scale.y = H / 2.9;
		} else if (i === 3) kit(H);
		else {
			guitar(i === 2);
			if (zoom) {
				root.scale.setScalar(H / 1.08);
				root.position.x = -2.47 * root.scale.x;
			}
		}
		// Batch unmoving parts by material.
		const batches = new Map<T.Material, T.BufferGeometry[]>();
		for (const child of [...root.children]) {
			if (!(child instanceof T.Mesh) || pieces.includes(child)) continue;
			const list = batches.get(child.material) ?? [];
			child.updateMatrix();
			const g = child.geometry.index
				? child.geometry.toNonIndexed()
				: child.geometry;
			list.push(g.applyMatrix4(child.matrix));
			batches.set(child.material, list);
			root.remove(child);
		}
		for (const [m, list] of batches) mesh(mergeGeometries(list), m, 0, 0, 0);
		draw();
	}
	return {
		build,
		tilt: () => {
			side = !side;
			draw();
			return side;
		},
		pulse: (j: number) => {
			if (pieces[j] && !reduced.matches) {
				active.set(j, performance.now());
				draw();
			}
		},
	};
}
