export type Rect = [number, number, number, number];
type Scene = {
	stage: HTMLElement;
	source: HTMLElement;
	frame: HTMLElement;
	copy: HTMLImageElement;
	target: Rect;
	index: number;
};
// Source images and live pages keep their aspect ratios. Motion is tied to measured bounds.
export function choreograph(
	{ stage, source, frame, copy, target, index }: Scene,
	returning: boolean,
) {
	const length = [1210, 1280, 1360][index] * (returning ? 0.89 : 1);
	const options: KeyframeAnimationOptions = {
		duration: length,
		fill: "both",
		easing: "cubic-bezier(.42,0,.52,1)",
		direction: returning ? "reverse" : "normal",
	};
	const animations: Animation[] = [];
	function move(el: Element, steps: Keyframe[]) {
		const a = el.animate(steps, options);
		animations.push(a);
		return a;
	}
	const w = innerWidth,
		h = innerHeight;
	const img = source.querySelector<HTMLElement>(
		index === 1 ? "picture" : ".source",
	);
	if (!img) throw Error("Source missing");
	const b = img.getBoundingClientRect();
	const [tx, ty, tw, th] = target;
	const ox = b.left + b.width / 2,
		oy = b.top + b.height / 2;
	const dx = tx + tw / 2,
		dy = ty + th / 2;
	const size = index === 0 ? img.offsetWidth : b.width;
	const height = index === 0 ? img.offsetHeight : b.height;
	Object.assign(copy.style, {
		width: size + "px",
		height: height + "px",
		left: ox - size / 2 + "px",
		top: oy - height / 2 + "px",
		objectFit: index === 0 ? "contain" : "cover",
		borderRadius: index === 1 ? "50%" : "0",
	});
	const travel = (x: number, y: number, k: number, r = 0) =>
		"translate3d(" +
		(x - ox) +
		"px," +
		(y - oy) +
		"px,0) rotate(" +
		r +
		"deg) scale(" +
		k +
		")";
	const center = travel(w / 2, h / 2, Math.max(w / size, h / height) * 1.14);
	const targetPose = travel(
		dx,
		dy,
		Math.max(0.2, tw / size),
		index === 0 ? 7 : 0,
	);
	const start = index === 0 ? getComputedStyle(img).transform : "none";
	const caption = source.querySelector(".caption");
	if (caption)
		move(caption, [
			{ transform: "none", opacity: 1 },
			{
				transform:
					index === 2
						? "translateY(-15%) rotate(-4deg)"
						: "translateX(" + (index === 0 ? -16 : 16) + "%)",
				opacity: 0,
				offset: 0.36,
			},
			{ opacity: 0 },
		]);
	const strips = stage.querySelectorAll<HTMLElement>(".piece");
	const masks: string[][] = [
		[
			"inset(52% 50% 48% 50%)",
			"inset(31% 14% 23% 14%)",
			"inset(13% 0% 5% 0%)",
			"inset(0%)",
		],
		[
			"ellipse(0% 0% at 52% 54%)",
			"ellipse(22% 42% at 53% 52%)",
			"ellipse(54% 61% at 51% 53%)",
			"ellipse(100% 100% at 50% 50%)",
		],
		[
			"polygon(0 100%,24% 100%,45% 100%,74% 100%,100% 100%,100% 100%,0 100%)",
			"polygon(0 76%,24% 62%,45% 47%,74% 52%,100% 69%,100% 100%,0 100%)",
			"polygon(0 31%,24% 16%,45% 10%,74% 17%,100% 22%,100% 100%,0 100%)",
			"polygon(0 0%,24% 0%,45% 0%,74% 0%,100% 0%,100% 100%,0 100%)",
		],
	];
	const reveal = move(
		frame,
		masks[index].map((clipPath, n) => ({
			clipPath,
			transform: "translateY(" + [4, 3, 1, 0][n] + "%)",
			opacity: 1,
			offset: [0.23, 0.48, 0.72, 1][n],
		})),
	);
	if (index === 0) {
		move(copy, [
			{ transform: start, opacity: 0 },
			{ transform: start, opacity: 1, offset: 0.08 },
			{
				transform: travel(
					w * 0.55,
					h * 0.5,
					Math.min((w * 0.66) / size, (h * 0.72) / height),
					-2,
				),
				opacity: 1,
				offset: 0.37,
			},
			{ transform: targetPose, opacity: 1, offset: 0.72 },
			{ transform: targetPose, opacity: 1, offset: 0.98 },
			{ transform: targetPose, opacity: 1 },
		]);
		source.querySelectorAll(".sleeve").forEach(
			(s, i) =>
				void move(s, [
					{ translate: "0 0" },
					{
						translate: (1.5 - i) * 78 + "% -94%",
						rotate: "0deg",
						offset: 0.33 + i * 0.025,
					},
					{ translate: "0 -115%" },
				]),
		);
		strips.forEach((el, n) => {
			const side = n ? 1 : -1;
			move(el, [
				{ transform: "translateX(" + side * 105 + "%)" },
				{ transform: "translateX(" + side * 105 + "%)", offset: 0.04 },
				{ transform: "translateX(0%)", offset: 0.32 },
				{ transform: "translateX(0%)", offset: 0.48 },
				{ transform: "translateX(" + side * 105 + "%)", offset: 0.87 },
				{ transform: "translateX(" + side * 105 + "%)" },
			]);
		});
	} else if (index === 1) {
		move(copy, [
			{ opacity: 0, transform: start },
			{ opacity: 1, transform: start, offset: 0.08 },
			{
				opacity: 1,
				transform: travel(
					w * 0.55,
					h * 0.51,
					Math.min((w * 0.89) / size, (h * 0.96) / height),
				),
				offset: 0.39,
			},
			{ opacity: 1, transform: targetPose, offset: 0.63 },
			{ opacity: 0, transform: targetPose, offset: 0.78 },
			{ opacity: 0 },
		]);
		strips.forEach(
			(el, n) =>
				void move(el, [
					{ transform: "translateX(-130%) skew(-19deg)" },
					{
						transform: "translateX(-130%) skew(-19deg)",
						offset: 0.15 + n * 0.12,
					},
					{
						transform: "translateX(150%) skew(-19deg)",
						offset: 0.74 + n * 0.12,
					},
					{ transform: "translateX(150%) skew(-19deg)" },
				]),
		);
	} else {
		move(copy, [
			{ opacity: 0, transform: start },
			{ opacity: 1, transform: start, offset: 0.2 },
			{ opacity: 1, transform: center, offset: 0.58 },
			{ opacity: 0, transform: center },
		]);
		strips.forEach((el, n) => {
			const side = n ? 1 : -1;
			move(el, [
				{ opacity: 0, transform: "translateY(8%)" },
				{ opacity: 1, transform: "translateY(0%)", offset: 0.34 },
				{
					opacity: 1,
					transform:
						"translateX(" + side * 12 + "%) rotate(" + side * 3 + "deg)",
					offset: 0.54,
				},
				{
					opacity: 1,
					transform:
						"translateX(" + side * 104 + "%) rotate(" + side * 12 + "deg)",
				},
			]);
		});
	}
	return {
		finished: reveal.finished,
		clear: () => {
			for (const a of animations) a.cancel();
		},
	};
}
