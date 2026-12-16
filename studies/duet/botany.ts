// Draw each specimen once at display resolution. Each petal has a curved
// midrib, opening angle, lip, corrugations and a separate fan of veins.
export function bloom(canvas: HTMLCanvasElement, seed: number, petals: number) {
	const ctx = canvas.getContext("2d");
	if (!ctx) return;
	const size = canvas.width;
	let state = seed;
	function random() {
		state = (Math.imul(1664525, state) + 1013904223) >>> 0;
		return state / 4294967296;
	}
	const { sin, cos, PI, pow } = Math;
	const tau = PI * 2;
	ctx.setTransform(size / 1100, 0, 0, size / 1100, size / 2, size / 2);
	ctx.clearRect(-550, -550, 1100, 1100);
	ctx.rotate(seed * 0.97);
	ctx.scale(1, seed % 2 ? 0.84 : 0.96);
	for (let i = 0; i < petals; i++) {
		const turn = (tau * i) / petals + random() * 0.27;
		const drift = (random() - 0.5) * 0.9;
		const phase = random() * tau;
		const angle = (3.8 + random() * 1.6) / petals;
		const reach = 395 + random() * 80;
		function sample(u: number, v: number) {
			const rib =
				Math.cos(u * 17 + phase) * 0.023 +
				Math.sin(u * 32 + phase) * 0.016 +
				sin(u * 77 + phase) * 0.007;
			const rim =
				1 -
				pow(Math.abs(u), 3) * 0.39 -
				0.116 * pow(Math.max(0, cos(u * 4)), 3) +
				rib;
			const r = v * reach * rim;
			const fold =
				sin(u * 9 + phase + v * 2.2) * 0.069 + sin(u * 21 + v) * 0.014;
			const a =
				turn +
				drift * (v - 0.35) +
				u * angle * (0.45 + 0.55 * sin(v * 2.4)) +
				fold * v;
			return [
				cos(a) * r + v * v * 20 * sin(phase),
				sin(a) * r * (1 + fold * 0.23),
			];
		}
		const edge = new Path2D();
		for (let k = 0; k <= 60; k++) {
			const [x, y] = sample(-1, k / 60);
			edge.lineTo(x, y);
		}
		for (let k = 1; k <= 210; k++) {
			const [x, y] = sample(k / 105 - 1, 1);
			edge.lineTo(x, y);
		}
		for (let k = 60; k >= 0; k--) {
			const [x, y] = sample(1, k / 60);
			edge.lineTo(x, y);
		}
		edge.closePath();
		ctx.globalCompositeOperation = "source-over";
		const pigment = ctx.createRadialGradient(0, 0, 15, 0, 0, reach);
		pigment.addColorStop(0, "rgba(12,9,62,.98)");
		pigment.addColorStop(0.34, "rgba(26,44,161,.76)");
		pigment.addColorStop(0.67, "rgba(91,162,249,.48)");
		pigment.addColorStop(1, "rgba(196,238,255,.7)");
		ctx.fillStyle = pigment;
		ctx.fill(edge);
		ctx.strokeStyle = "#cfefffaa";
		ctx.lineWidth = 1.55;
		ctx.stroke(edge);
		ctx.globalCompositeOperation = "screen";
		for (let j = 0; j < 510; j++) {
			const u = j / 255 - 1;
			const light =
				pow(0.5 + 0.5 * sin(u * 14 + phase), 2) * 0.32 + random() * 0.24;
			ctx.lineWidth = j % 21 === 0 ? 1.25 : 0.71;
			ctx.strokeStyle = "rgba(155,226,255," + light + ")";
			ctx.beginPath();
			const start = random() * 0.18;
			for (let k = 0; k <= 36; k++) {
				const v = start + ((1 - start) * k) / 36;
				const [x, y] = sample(
					u + sin(v * 13 + phase + u * 6) * (1 - v) * 0.04,
					v,
				);
				ctx.lineTo(x, y);
			}
			ctx.stroke();
		}
		for (let j = 0; j < 400; j++) {
			const u = random() * 2 - 1,
				v = 0.29 + 0.69 * random();
			ctx.strokeStyle = "rgba(175,244,255," + random() * 0.22 + ")";
			ctx.lineWidth = 0.6;
			ctx.beginPath();
			for (let k = 0; k <= 5; k++) {
				const [a, b] = sample(u + k * 0.009, Math.min(1, v + 0.01 * k));
				ctx.lineTo(a, b);
			}
			ctx.stroke();
		}
	}
	ctx.globalCompositeOperation = "source-over";
	const core = ctx.createRadialGradient(0, 0, 4, 0, 0, 132);
	core.addColorStop(0, "#02052c");
	core.addColorStop(0.6, "#070d54e6");
	core.addColorStop(1, "#21136c00");
	ctx.fillStyle = core;
	ctx.fillRect(-135, -135, 270, 270);
	for (let i = 0; i < 430; i++) {
		const t = random() * tau;
		const r = 60 + random() * 66 + 13 * sin(t * 5);
		const tip = t + 0.21 * sin(t * 9);
		ctx.strokeStyle = "rgba(247,226,166," + (0.2 + random() * 0.57) + ")";
		ctx.beginPath();
		ctx.moveTo(0, 0);
		ctx.quadraticCurveTo(
			cos(t) * r * 0.78,
			sin(t) * r * 0.78,
			cos(tip) * r,
			sin(tip) * r,
		);
		ctx.lineWidth = 0.5 + random() * 1.5;
		ctx.stroke();
		ctx.beginPath();
		ctx.ellipse(
			cos(tip) * r,
			sin(tip) * r,
			2 + random() * 4,
			1 + random() * 2,
			tip + 0.7,
			0,
			tau,
		);
		ctx.fillStyle = ["#ff682e", "#ffb333", "#ffe596", "#ffecd5"][
			Math.floor(random() * 4)
		];
		ctx.fill();
	}
	for (let i = 0; i < 840; i++) {
		const r = Math.sqrt(random()) * 53,
			a = random() * tau;
		ctx.fillStyle = ["#071233", "#202277", "#080e34", "#b3b7f3"][
			Math.floor(random() * 3.22)
		];
		ctx.beginPath();
		ctx.arc(r * cos(a), r * sin(a), 1 + random() * 4, 0, tau);
		ctx.fill();
	}
}
