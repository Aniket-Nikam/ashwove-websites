// One transient copy of the decoded anchor travels in the dialog plane.
// The live site stays at its actual viewport size and owns the last frame.
export function choreograph(
	frame: HTMLElement,
	source: HTMLElement,
	index: number,
	rect: number[],
	returning: boolean,
) {
	const art = source.querySelector<HTMLElement>(
		".folioVisual[aria-hidden=false]",
	)!;
	const print = art.querySelector<HTMLImageElement>(".source")!;
	const b = art.getBoundingClientRect(),
		[x, y, w, h] = rect;
	const dx = x + w / 2 - b.left - b.width / 2,
		dy = y + h / 2 - b.top - b.height / 2;
	const layer = document.createElement("div");
	layer.className = "crossing";
	const proxy = print.cloneNode() as HTMLImageElement;
	layer.append(proxy);
	frame.after(layer);
	Object.assign(layer.style, {
		width: b.width + "px",
		height: b.height + "px",
		left: b.left + "px",
		top: b.top + "px",
	});
	const anim: Animation[] = [];
	const move = (el: Element, frames: Keyframe[]) =>
		anim.push(
			el.animate(frames, {
				duration: [1040, 1210, 1160][index],
				direction: returning ? "reverse" : "normal",
				fill: "both",
				easing: "cubic-bezier(.43,.06,.26,1)",
			}),
		);
	const pose = (t: number) => {
		const arc = Math.sin(Math.PI * t);
		const angle = [-11 * (1 - t) ** 3, -10 * (1 - t) + 13 * arc, 3 * (1 - t)][
			index
		];
		const turn = [-9, 49, -14][index] * arc;
		const rise = [-0.045, -0.02, 0.065][index] * innerHeight * arc;
		const scaleX = 1 + (w / b.width - 1) * t,
			scaleY = 1 + (h / b.height - 1) * t;
		return (
			"translate3d(" +
			dx * t +
			"px," +
			(dy * t + rise) +
			"px,0) perspective(1550px) rotateY(" +
			turn +
			"deg) rotate(" +
			angle +
			"deg) scale(" +
			scaleX +
			"," +
			scaleY +
			")"
		);
	};
	const poses = [0, 0.1, 0.22, 0.36, 0.5, 0.65, 0.779, 0.78, 0.9, 1].map(
		(t) => ({
			offset: t,
			transform: pose(Math.min(1, t / 0.78)),
			opacity: t < 0.78 ? 1 : 0,
		}),
	);
	move(frame, [
		{ opacity: 0 },
		{ opacity: 0, offset: 0.67 },
		{ opacity: 1, offset: 0.78 },
		{ opacity: 1 },
	]);
	move(layer, poses);
	move(art, [{ visibility: "hidden" }, { visibility: "hidden" }]);
	for (const el of [
		...source.querySelectorAll(".index,.story"),
		document.querySelector("header")!,
	]) {
		move(el, [
			{ opacity: 1, transform: "none" },
			{
				opacity: 0,
				transform: index === 2 ? "translateY(-38px)" : "translateX(-32px)",
				offset: 0.26,
			},
			{ opacity: 0 },
		]);
	}
	if (index === 1) {
		const reflection = document.createElement("i");
		layer.append(reflection);
		move(proxy, [
			{ transform: "none" },
			{
				transform: "rotate(10deg) scale(2.2) translate(-8%,-14%)",
				offset: 0.77,
			},
			{ transform: "rotate(10deg) scale(2.2) translate(-8%,-14%)" },
		]);
		move(reflection, [
			{ transform: "translateX(-100%)" },
			{ transform: "translateX(100%)", offset: 0.72 },
			{ transform: "translateX(100%)" },
		]);
	}
	if (index === 2) {
		const bird = art.querySelector(".bird")!.cloneNode() as HTMLImageElement;
		bird.className = "flight";
		frame.after(bird);
		Object.assign(bird.style, {
			width: b.width * 0.24 + "px",
			left: b.left + b.width * 0.05 + "px",
			top: b.top - b.height * 0.1 + "px",
		});

		move(bird, [
			{ transform: "rotate(-14deg)" },
			{ transform: "translate(-12vw,-9vh) rotate(-27deg)", offset: 0.38 },
			{ transform: "translate(-48vw,-32vh) rotate(12deg)", opacity: 0 },
		]);
	}
	return {
		finish() {
			for (const a of anim) if (a.playState === "running") a.finish();
		},
		playing: () => anim.some((a) => a.playState === "running"),
		finished: Promise.all(anim.map((a) => a.finished)),
		rewind() {
			for (const a of anim) a.reverse();
			return Promise.all(anim.map((a) => a.finished));
		},
		clear() {
			for (const a of anim) a.cancel();
			layer.remove();
			frame.parentNode?.querySelector(".flight")?.remove();
		},
	};
}
