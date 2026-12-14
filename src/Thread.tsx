import { plate } from "./ink";
import { useEffect, useRef } from "react";
export function Thread({ tension = 0 }: { tension?: number }) {
	const shape = useRef(tension);
	const ref = useRef<HTMLCanvasElement>(null);
	useEffect(() => {
		const canvas = ref.current;
		if (!canvas) return;
		const c = canvas,
			context = c.getContext("2d");
		if (!context) return;
		const ctx = context;
		let last = "",
			dial = 0;
		function adjust(e: Event) {
			if (!tension) {
				dial = (e as CustomEvent<number>).detail;
				request();
			}
		}
		let ink: ReturnType<typeof plate> | undefined;
		const reduced = matchMedia("(prefers-reduced-motion: reduce)");
		let frame = 0,
			x = 0,
			y = 0,
			tx = 0,
			ty = 0;
		function paint() {
			frame = 0;
			const box = c.getBoundingClientRect();
			if (box.bottom < 0 || box.top > innerHeight) return;
			const w = box.width,
				h = box.height,
				d = Math.min(devicePixelRatio, 2);
			if (!w || !h) return;
			if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) {
				ink = undefined;
				c.width = Math.round(w * d);
				c.height = Math.round(h * d);
			}
			const mobile = !tension && w / h < 1.06;
			const s = Math.min(
				w / (mobile ? 625 : tension ? 600 : 1000),
				h / (mobile ? 1080 : tension ? 462 : 640),
			);

			ctx.setTransform(
				d * s,
				0,
				0,
				d * s,
				d * (w * (mobile ? 0.52 : 0.5) - s * (mobile || tension ? 760 : 500)),
				d * (h * (mobile ? 0.66 : 0.5) - 320 * s),
			);
			x += (tx - x) * 0.105;
			y += (ty - y) * 0.105;
			const p =
				reduced.matches || tension
					? 0
					: Math.min(1, Math.max(0, scrollY / h / 0.69));
			if (reduced.matches) shape.current = tension;
			else if (Math.abs(tension - shape.current) < 0.003)
				shape.current = tension;
			else shape.current += (tension - shape.current) * 0.13;
			const current = shape.current;
			const key = [w, h, d, p, x, y, dial, current].join();
			if (key === last) return;
			last = key;
			c.parentElement?.style.setProperty("--pull", String(p));
			ink ??= plate(ctx);
			ink.clear();
			for (let i = 0; i < 172; i++) {
				const t = i / 171,
					u = t - 0.5,
					b = Math.sin(t * Math.PI),
					r = Math.sin(10 * t + tension / 5) * 14;
				const v = p * p * (3 - 2 * p),
					z = 1 - v;
				const a = (x * 85 + tension * 2 + dial * 1.6) * b,
					f = (y * 100 + dial) * b + r;
				const trace = ink;
				trace.start(
					-400,
					452 + 155 * u,
					(i % 13 === 0 ? 1 : 0.56) * (76 + 111 * Math.sin(i * 478) ** 2),
				);
				let n = 0;
				function curve(...pts: number[]) {
					for (let j = 0; j < 6; j += 2) {
						const q = ++n / 18;
						pts[j] = pts[j] * z + (-400 + 1800 * q) * v;
						pts[j + 1] =
							pts[j + 1] * z +
							(350 + u * 132 + Math.sin(q * 9 + t * 1.5) * 94) * v;
					}
					trace.curve(pts);
				}
				if (tension) {
					// Fold each strand around the centre of the brief. Studio steps unwind the stack.
					const phase = current / 14;
					const radius = 87 + u * 104,
						tilt = phase * 0.4 + t * 1.5;
					const sizeX = 1.38 + 0.25 * Math.cos(phase);
					const point = (k: number) => {
						const a = k + tilt;
						return [
							758 + Math.cos(a) * radius * sizeX + 44 * Math.sin(2 * k + phase),
							310 + radius * Math.sin(a) + 35 * Math.cos(k * 3 + t * 5 + phase),
						];
					};
					const start = point(0);
					trace.start(
						start[0],
						start[1],
						(i % 9 === 0 ? 100 : 42) + 20 * Math.cos(t * 16),
					);
					for (let seg = 0; seg < 8; seg++) {
						const j = (seg * Math.PI) / 4,
							end = j + Math.PI / 4;
						const a = point(j),
							b = point(end),
							c = point(j + 0.01),
							d = point(end - 0.01);
						trace.curve([
							a[0] + 26 * (c[0] - a[0]),
							a[1] + 26 * (c[1] - a[1]),
							b[0] + 26 * (d[0] - b[0]),
							b[1] + 26 * (d[1] - b[1]),
							b[0],
							b[1],
						]);
					}
					continue;
				}
				const fold = Math.cos(6.28 * t),
					tip = Math.sin(4 * t);
				curve(
					110,
					436 + 55 * u,
					394 - 44 * u,
					667 + 170 * u - f,
					561 + 66 * u,
					438 + 85 * u,
				);
				curve(
					728 + u * 176,
					209 + f,
					694 + a + u * 185,
					57 + u * 134 + fold * 26,
					836 + a + u * 116,
					125 + u * 88 + fold * 26,
				);
				curve(
					978 + a + u * 47,
					193 + u * 42 + fold * 26,
					684 + u * 248,
					565 + u * 270 - f,
					618 + u * 102,
					395 + u * 200,
				);
				curve(
					552 - u * 44,
					225 + u * 130 + f,
					692 + u * 42,
					169 + 140 * u - f + tip * 18,
					828,
					336 + u * 155,
				);
				curve(
					964 - u * 42,
					503 + u * 170 + f - tip * 18,
					970,
					504 - u * 115,
					1110,
					360 + u * 200,
				);
				curve(1250, 216 + u * 515, 1270, 348, 1400, 316);
			}
			ink.draw();
			if (
				Math.abs(tension - current) + Math.abs(tx - x) + Math.abs(ty - y) >
				0.003
			)
				request();
		}
		function request() {
			if (!frame) frame = requestAnimationFrame(paint);
		}
		function move(e: PointerEvent) {
			if (!reduced.matches && !tension) {
				tx = e.clientX / innerWidth - 0.5;
				ty = e.clientY / innerHeight - 0.5;
				request();
			}
		}
		const observer = new ResizeObserver(request);
		observer.observe(c);
		addEventListener("tension", adjust);
		addEventListener("pointermove", move);
		addEventListener("scroll", request);
		reduced.addEventListener("change", request);
		paint();
		return () => {
			observer.disconnect();
			removeEventListener("tension", adjust);
			removeEventListener("pointermove", move);
			removeEventListener("scroll", request);
			reduced.removeEventListener("change", request);
			cancelAnimationFrame(frame);
		};
	}, [tension]);
	return <canvas ref={ref} aria-label="Woven Ashwove monogram" />;
}
