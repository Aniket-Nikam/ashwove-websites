// Map the live document's landmark into the source print. The original print stays underneath until the live image covers it.
export function choreograph(
	frame: HTMLElement,
	source: HTMLElement,
	index: number,
	rect: number[],
	returning: boolean,
) {
	const anchor = source.querySelector<HTMLElement>(
		[".source", "picture", ".art"][index],
	)!;
	const box = anchor.getBoundingClientRect();
	const w = frame.offsetWidth,
		h = frame.offsetHeight;
	const [left, top, width, height] = rect;
	const x = left + width / 2,
		y = top + height / 2;
	const ratio = Math.min(
		2,
		Math.max(
			0.3,
			Math.min(anchor.offsetWidth / width, anchor.offsetHeight / height),
		),
	);
	const dx = box.left + box.width / 2 - x,
		dy = box.top + box.height / 2 - y;
	const pose = (t: number) => {
		const a = 1 - t;
		const tilt = [-7, -15, 0][index] * a * a;
		const lift = index === 0 ? Math.sin(t * Math.PI) * -h * 0.045 : 0;
		const scale =
			ratio +
			(1 - ratio) * t +
			(index === 2 ? 0.16 * Math.sin(Math.PI * t) : 0);
		return (
			"translate3d(" +
			dx * a +
			"px," +
			(dy * a + lift) +
			"px,0) rotate(" +
			tilt +
			"deg) perspective(1500px) rotateY(" +
			[9, -14, 7][index] * Math.sin(Math.PI * t) +
			"deg) scale(" +
			scale +
			")"
		);
	};
	const crop = (t: number) => {
		const k = 1 - t;
		if (index === 1)
			return (
				"ellipse(" +
				(width * 0.54 * k + w * 1.5 * t) +
				"px " +
				(height * 0.54 * k + h * 1.5 * t) +
				"px at " +
				x +
				"px " +
				y +
				"px)"
			);
		const ox = index === 0 ? 0 : 0.04;
		const margins = [
			top + height * ox,
			w - left - width * (1 - ox),
			h - top - height * (1 - ox),
			left + width * ox,
		];
		return (
			"inset(" +
			margins.map((v) => Math.max(0, v) * k + "px").join(" ") +
			" round " +
			k * (index === 2 ? 98 : 24) +
			"px)"
		);
	};
	const options: KeyframeAnimationOptions = {
		duration: (returning ? 0.86 : 1) * [910, 1080, 980][index],
		direction: returning ? "reverse" : "normal",
		fill: "both",
		easing: "cubic-bezier(.42,0,.23,1)",
	};
	frame.style.transformOrigin = x + "px " + y + "px";
	const animations: Animation[] = [];
	const move = (el: Element, steps: Keyframe[]) =>
		animations.push(el.animate(steps, options));
	move(
		frame,
		[0, 0.0999, 0.1, 0.18, 0.27, 0.54, 0.82, 1].map((t) => ({
			offset: t,
			opacity: t < 0.1 ? 0 : 1,
			transform: pose(Math.max(0, (t - 0.18) / 0.82)),
			clipPath: crop(index === 0 ? t * t : index === 1 ? t ** 3.6 : t ** 1.45),
		})),
	);
	const art = source.querySelector(".art")!;
	const surround = getComputedStyle(source).backgroundColor;
	move(source, [
		{ zIndex: 3, boxShadow: "0 0 0 110vmax " + surround },
		{ zIndex: 3, boxShadow: "0 0 0 110vmax " + surround },
	]);
	// The mirror moves laterally. Cut its print on the same compositor
	// timeline as the live lens so the two portraits cannot separate.
	// The deck and garden stay underneath while the live frame is promoted.
	if (index === 1) {
		move(art, [
			{ opacity: 1 },
			{ opacity: 1, offset: 0.0999 },
			{ opacity: 0, offset: 0.1 },
			{ opacity: 0 },
		]);
	} else
		move(art, [
			{ visibility: "visible", transform: "none" },
			{ visibility: "visible", transform: "none", offset: 0.16 },
			{ visibility: "visible", transform: "scale(.91)", offset: 0.21 },
			{ visibility: "hidden", transform: "scale(.91)", offset: 0.211 },
			{ visibility: "hidden", transform: "scale(.91)" },
		]);
	const caption = source.querySelector(".caption")!;
	move(caption, [
		{ opacity: 1, transform: "none" },
		{
			opacity: 0,
			transform:
				index === 2
					? "translateY(28px)"
					: "translateX(" + (index === 0 ? -36 : 36) + "px)",
			offset: 0.37,
		},
		{ opacity: 0 },
	]);
	return {
		playing: () => animations.some((a) => a.playState === "running"),
		rewind() {
			for (const a of animations) a.reverse();
			return Promise.all(animations.map((a) => a.finished));
		},
		finished: Promise.all(animations.map((a) => a.finished)),
		clear() {
			for (const a of animations) a.cancel();
		},
	};
}
