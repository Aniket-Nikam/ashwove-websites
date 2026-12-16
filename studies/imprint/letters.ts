// Ashwove display alphabet. Each die is drawn on a 60 × 100 unit grid.
const outlines: Record<string, string> = {
	R: "M1 100V0H32Q59 0 59 26V34Q59 50 46 54Q58 57 58 74V100H36V72Q36 63 28 63H23V100ZM23 17V46H29Q37 46 37 36V26Q37 17 29 17Z",
	E: "M2 0H58V19H25V39H53V58H25V81H59V100H2Z",
	D: "M1 0H30Q59 0 59 30V70Q59 100 30 100H1ZM24 18V82H29Q36 82 36 72V28Q36 18 29 18Z",
	S: "M1 64H23V75Q23 84 30 84Q37 84 37 76Q37 67 27 60L15 51Q1 41 1 25Q1 -1 30 -1Q58 -1 58 25V33H37V25Q37 16 30 16Q23 16 23 24Q23 31 35 39L46 47Q59 57 59 73Q59 101 30 101Q1 101 1 75Z",
	I: "M2 0H58V100H2Z",
	G: "M59 100H44L42 92Q36 101 25 101Q1 101 1 72V30Q1 -1 31 -1Q59 -1 59 28V35H37V26Q37 17 30 17Q23 17 23 28V73Q23 83 30 83Q38 83 38 72V62H30V45H59Z",
	N: "M1 0H24L39 54L38 0H59V100H37L21 44L22 100H1Z",
	F: "M2 0H59V19H25V41H54V60H25V100H2Z",
	Q: "M2 29Q2 -1 30 -1Q58 -1 58 29V72Q58 83 53 89L61 98L48 110L37 100L30 101Q2 101 2 73ZM24 29V72Q24 83 30 83Q36 83 36 72V29Q36 17 30 17Q24 17 24 29Z",
	U: "M1 0H23V72Q23 83 30 83Q37 83 37 72V0H59V72Q59 101 30 101Q1 101 1 72Z",
	C: "M59 39H37V27Q37 17 30 17Q23 17 23 27V73Q23 83 30 83Q37 83 37 73V60H59V71Q59 101 30 101Q1 101 1 71V29Q1 -1 30 -1Q59 -1 59 29Z",
	Y: "M-1 0H22L30 37L39 0H61L41 62V100H19V62Z",
	"1": "M4 15Q22 14 24 0H48V100H22V33H4Z",
	"2": "M1 100V88Q1 68 21 50Q37 36 37 26Q37 17 30 17Q23 17 23 27V37H1V29Q1 -1 30 -1Q59 -1 59 26Q59 44 39 62Q27 74 26 81H59V100Z",
	"5": "M1 65H23V75Q23 83 30 83Q37 83 37 74V55Q37 46 30 46Q24 46 23 55H2L4 0H57V19H24L23 37Q29 30 39 30Q59 30 59 54V74Q59 101 30 101Q1 101 1 75Z",
	"9": "M2 69H23V74Q23 83 30 83Q37 83 37 74V56Q32 63 22 63Q1 63 1 39V27Q1 -1 30 -1Q59 -1 59 28V71Q59 101 30 101Q2 101 2 75ZM23 26V38Q23 47 30 47Q37 47 37 38V26Q37 17 30 17Q23 17 23 26Z",
};
outlines.$ = outlines.S + "M26 -11H35V0H26ZM26 100H35V111H26Z";
export const dies = Object.fromEntries(
	Object.entries(outlines).map(([c, path]) => [c, new Path2D(path)]),
);
export type Letter = {
	c: string;
	x: number;
	y: number;
	w: number;
	h: number;
	slope: number;
	dx: number;
	dy: number;
};
export function line(
	text: string,
	x: number,
	y: number,
	w: number,
	h: number,
	slope: number,
	depth: number,
	drop: number,
	vanish: number,
): Letter[] {
	const letters = [...text],
		widths = letters.map((c) => (c === "I" ? 0.43 : c === "$" ? 0.68 : 1));
	const total = widths.reduce((a, b) => a + b, 0);
	let from = 0;
	const project = (t: number) => t / (1 - vanish + t * vanish);
	return letters.map((c, i) => {
		const start = project(from / total),
			end = project((from + widths[i] - 0.035) / total);
		from += widths[i];
		const scale = 1 - vanish * start;
		return {
			c,
			x: x + start * w,
			y: y + start * w * slope,
			w: (end - start) * w,
			h: h * scale,
			slope: slope - (vanish * h) / w / 2,
			dx: depth * scale,
			dy: drop * scale,
		};
	});
}
export function print(
	ctx: CanvasRenderingContext2D,
	letters: Letter[],
	ratio: number,
	leaves: number,
) {
	const matrix = (l: Letter, t: number) =>
		ctx.setTransform(
			(ratio * l.w) / 60,
			(ratio * l.slope * l.w) / 60,
			0,
			(ratio * l.h) / 100,
			ratio * (l.x + t * l.dx),
			ratio * (l.y + t * l.dy),
		);
	const ordered = letters.slice().sort((a, b) => b.x - a.x);
	// The shadow lands on a second, oblique plane. Ink density falls off at its far edge.
	for (const l of ordered) {
		matrix(l, 1);
		ctx.transform(1, 0, -0.53, -0.16, 53, 116);
		const shade = ctx.createLinearGradient(0, 0, 0, 100);
		shade.addColorStop(0, "#19141100");
		shade.addColorStop(1, "#19141145");
		ctx.fillStyle = shade;
		ctx.fill(dies[l.c], "evenodd");
	}
	for (const l of ordered) {
		const path = dies[l.c];
		if (l.y + l.h + l.dy < 0 || l.y + l.slope * l.w > ctx.canvas.height / ratio)
			continue;
		const price = "1259$".includes(l.c);
		const steps = price
			? leaves
			: Math.min(18, Math.ceil(Math.hypot(l.dx, l.dy) / 4.5));
		// The page estimate prints one separate edge for each designed route.
		for (let i = steps; i > 0; i--) {
			const t = i / steps;
			matrix(l, t);
			ctx.fillStyle = price
				? "#fa3b14"
				: t > 0.72
					? "#761906"
					: t > 0.3
						? "#49150c"
						: "#251813";
			ctx.fill(path, "evenodd");
			matrix(l, t - 0.31 / steps);
			ctx.fillStyle = price ? "#211f1a" : "#ff815b";
			ctx.fill(path, "evenodd");
			matrix(l, t - 0.62 / steps);
			ctx.fillStyle = price ? "#f33e17" : "#30150f";
			ctx.fill(path, "evenodd");
		}
	}
	for (const l of ordered) {
		const path = dies[l.c];
		matrix(l, 0);
		const ink = ctx.createLinearGradient(0, 0, 20, 105);
		ink.addColorStop(0, "#ff542c");
		ink.addColorStop(0.56, "#ff3813");
		ink.addColorStop(1, "#e8270b");
		ctx.fillStyle = "1259$".includes(l.c) ? "#1b1c19" : ink;
		ctx.fill(path, "evenodd");
	}
}
