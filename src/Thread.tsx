import { plate } from "./ink";
import { useEffect, useRef } from "react";
export function Thread() {
	const ref = useRef<HTMLCanvasElement>(null);
	useEffect(() => {
		const c = ref.current;
		const ctx = c?.getContext("2d");
		if (!ctx || !c) return;
		let last = "",
			frame = 0;
		let ink: ReturnType<typeof plate> | undefined;
		const reduced = matchMedia("(prefers-reduced-motion: reduce)");
		const paint = () => {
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
			const mobile = w / h < 1.06;
			const s = Math.min(w / (mobile ? 560 : 1000), h / (mobile ? 1020 : 620));
			const ox = w * (mobile ? 0.52 : 0.5) - s * (mobile ? 735 : 500),
				oy = h * (mobile ? 0.635 : 0.5) - s * 315;
			ctx.setTransform(d * s, 0, 0, d * s, d * ox, d * oy);
			const p = reduced.matches
				? 0
				: Math.min(1, Math.max(0, scrollY / h / 0.62));
			const key = [w, h, d, p].join();
			if (last === key) return;
			last = key;
			c.parentElement?.style.setProperty("--pull", String(p));
			c.parentElement?.toggleAttribute("data-unfolded", p > 0.24);
			ink ??= plate(ctx);
			ink.clear();
			const v = p * p * (3 - 2 * p),
				z = 1 - v;
			// In the final pose, the lowest fibres trace the edge of the first exhibit.
			const edge = (x: number) =>
				h * (0.69 + 0.105 * Math.cos(((x * s + ox) / w) * 4.4 - 0.55));
			for (let i = 0; i < 166; i++) {
				const t = i / 165,
					u = t - 0.5,
					twist = Math.sin(5.8 * t),
					lobe = Math.cos(4.2 * t);
				const start = -w / s - 100,
					end = w / s + 1000;
				const strand = ink;
				const finalY = (x: number) =>
					(edge(x) - oy) / s - (1 - t) * (36 + 26 * Math.cos(x / 110 + t));
				strand.start(
					start,
					(464 + 90 * u) * z + finalY(start) * v,
					(i % 11 === 0 ? 1 : 0.59) * (72 + 102 * Math.cos(i * 312) ** 2),
				);
				let n = 0;
				function curve(...pts: number[]) {
					for (let j = 0; j < 6; j += 2) {
						const q = ++n / 18;
						const x = -ox / s + (w / s) * (q * 1.2 - 0.1);
						pts[j] = pts[j] * z + x * v;
						pts[j + 1] = pts[j + 1] * z + finalY(x) * v;
					}
					strand.curve(pts);
				}
				// A loose bias fold, rolled back across a broad fan.
				curve(
					-105,
					394 + 175 * u,
					242,
					617 - 83 * u,
					481 + 43 * u,
					466 + 69 * u,
				);
				curve(
					720 - 156 * u,
					316 + 231 * u,
					796 + 206 * u,
					531 + 74 * twist,
					918 + 84 * u,
					363 + 110 * u,
				);
				curve(
					1040 - 38 * u,
					195 + 220 * u,
					863 + 80 * u,
					39 - 52 * u + 20 * lobe,
					713 + 115 * u,
					132 + 91 * u,
				);
				curve(
					563 + 150 * u,
					225 + 234 * u,
					569 + 128 * u,
					473 - 54 * twist,
					744 + 52 * u,
					401 - 97 * u,
				);
				curve(
					919 - 24 * u,
					329 - 194 * u,
					942 + 60 * u,
					93 + 162 * u,
					1128,
					194 + 176 * u,
				);
				curve(1314 - 60 * u, 253 + 270 * u, 1420, 440, end, 325);
			}
			ink.draw();
			if (p > 0.42) {
				ctx.save();
				ctx.setTransform(d, 0, 0, d, 0, 0);
				ctx.globalCompositeOperation = "destination-over";
				ctx.beginPath();
				for (let x = 0; x < w + 5; x += 4)
					ctx.lineTo(x, edge((x - ox) / s) + (1 - v) * h);
				ctx.lineTo(w, h);
				ctx.lineTo(0, h);
				ctx.closePath();
				ctx.fillStyle = "#cfcec7";
				ctx.fill();
				ctx.restore();
			}
		};
		function request() {
			if (!frame) frame = requestAnimationFrame(paint);
		}
		const observer = new ResizeObserver(request);
		observer.observe(c);

		addEventListener("scroll", request);
		reduced.addEventListener("change", request);
		paint();
		return () => {
			observer.disconnect();

			removeEventListener("scroll", request);
			reduced.removeEventListener("change", request);
			cancelAnimationFrame(frame);
		};
	}, []);
	return (
		<canvas
			ref={ref}
			role="img"
			aria-label="A fold of violet threads opens into Selected work"
		/>
	);
}
