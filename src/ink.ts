// Accumulate subpixel coverage directly into a reusable colour plate.
// A gradient stroke per path caused full-surface blending on software canvases.
export function plate(ctx: CanvasRenderingContext2D) {
	const { width: w, height: h } = ctx.canvas;
	const pixels = ctx.createImageData(w, h),
		rgba = pixels.data;
	const colour = [
		0x1523aa, 0x496cff, 0x0b17a1, 0x2340ff, 0x7eabff, 0x1925c8, 0x2322e2,
	];
	const { a: s, e: left, f: top } = ctx.getTransform();
	for (let row = 0; row < h; row++)
		for (let col = 0; col < w; col++) {
			const t = Math.max(
				0,
				Math.min(
					5.9999,
					(6 * ((col - left - 500 * s) * 450 + (row - top - 100 * s) * 520)) /
						(472900 * s),
				),
			);
			const j = t | 0,
				k = (row * w + col) * 4;
			for (let q = 0; q < 3; q++) {
				const shift = 16 - 8 * q;
				rgba[k + q] =
					((colour[j] >> shift) & 255) * (1 - t + j) +
					((colour[j + 1] >> shift) & 255) * (t - j);
			}
		}
	let x = 0,
		y = 0,
		weight = 0;
	return {
		clear() {
			for (let j = 3; j < rgba.length; j += 4) rgba[j] = 0;
		},
		start(px: number, py: number, strength: number) {
			x = px * s + left;
			y = py * s + top;
			weight = strength * Math.max(0.48, s);
		},
		curve(p: number[]) {
			const ax = x,
				ay = y,
				bx = p[0] * s + left,
				by = p[1] * s + top,
				cx = p[2] * s + left,
				cy = p[3] * s + top,
				dx = p[4] * s + left,
				dy = p[5] * s + top;
			for (let j = 1; j <= 38; j++) {
				const a = j / 38,
					b = 1 - a;
				const X =
						b * b * b * ax +
						3 * b * b * a * bx +
						3 * b * a * a * cx +
						a * a * a * dx,
					Y =
						b * b * b * ay +
						3 * b * b * a * by +
						3 * b * a * a * cy +
						a * a * a * dy;
				const nx = X - x,
					ny = Y - y;
				const count = Math.ceil(Math.max(Math.abs(nx), Math.abs(ny)));
				if (count > 0 && Math.max(x, X) >= 0 && Math.min(x, X) < w) {
					const vx = nx / count,
						vy = ny / count;
					const m = weight * Math.sqrt(vx * vx + vy * vy);
					for (let t = 0; t < count; t++) {
						const xx = x + t * vx,
							yy = y + t * vy;
						if (xx < 0 || xx >= w - 1 || yy < 0 || yy >= h - 1) continue;
						const ix = xx | 0,
							iy = yy | 0,
							fx = xx - ix,
							fy = yy - iy,
							k = (iy * w + ix) * 4 + 3;
						rgba[k] += m * (1 - fx) * (1 - fy);
						rgba[k + 4] += m * fx * (1 - fy);
						rgba[k + 4 * w] += m * (1 - fx) * fy;
						rgba[k + 4 * w + 4] += m * fx * fy;
					}
				}
				x = X;
				y = Y;
			}
		},
		draw() {
			ctx.putImageData(pixels, 0, 0);
		},
	};
}
