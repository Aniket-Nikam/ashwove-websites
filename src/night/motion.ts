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
		".anchorArt[aria-hidden=false]",
	)!;
	const print = art.querySelector<HTMLImageElement>(".source")!;
	const b = art.getBoundingClientRect(),
		[x, y, w, h] = rect;
	const dx = x + w / 2 - b.left - b.width / 2,
		dy = y + h / 2 - b.top - b.height / 2;
	if (!b.width || !b.height || w <= 0 || h <= 0)
		throw Error("Missing artwork bounds");
	const daylight = document.createElement("div");
	daylight.className = "daylight";
	daylight.style.background = ["#f2efe6", "#d3e3f5", "#e8edce"][index];
	frame.before(daylight);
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
	const phone = innerWidth <= 650;
	// Register both school illustrations on the roof peak in the theatre's cover crop.
	const pictureWidth = Math.max(w, h * 1.5);
	const roofX =
		(w - pictureWidth) * (phone ? 0.72 : 0.5) + pictureWidth * 0.715;
	const roofY =
		(h - pictureWidth / 1.5) * (phone ? 0.5 : 0.6) +
		(pictureWidth * 0.15) / 1.5;
	const zoom = index === 2 ? (phone ? 1.14 : 1.38) : 1;
	const move = (el: Element, frames: Keyframe[]) =>
		anim.push(
			el.animate(frames, {
				duration: [1160, 1240, 1360][index],
				direction: returning ? "reverse" : "normal",
				fill: "both",
				easing: "cubic-bezier(.35,.09,.57,1)",
			}),
		);
	const pose = (t: number) => {
		const arc = Math.sin(Math.PI * t);
		const angle = [
			-11 + (innerWidth <= 700 ? 18 : 16) * t,
			-10 + 33 * t + 5 * arc,
			3 * (1 - t),
		][index];
		const turn = [-8, 29, -7][index] * arc;
		const rise = [-0.045, -0.02, 0.035][index] * innerHeight * arc;
		const approach = 1 + (zoom - 1) * t * t;
		const scaleX = 1 + (w / b.width - 1) * t,
			scaleY = 1 + (h / b.height - 1) * t;
		return (
			"translate3d(" +
			(dx * t + (w / 2 - roofX) * (approach - 1)) +
			"px," +
			(dy * t + rise + (h / 2 - roofY) * (approach - 1)) +
			"px,0) perspective(1550px) rotateY(" +
			turn +
			"deg) rotate(" +
			angle +
			"deg) scale(" +
			scaleX * approach +
			"," +
			scaleY * approach +
			")"
		);
	};
	// Only the light changes continuously. A step at the same timeline
	// position gates the two images, including when playback reverses.
	const handoff = index === 2 ? 0.61 : 0.7;
	const poses = [
		0,
		0.08,
		0.18,
		0.28,
		0.39,
		0.46,
		0.53,
		handoff * 0.91,
		handoff * 0.96,
		handoff,
		0.86,
		1,
	].map((offset) => {
		const u = Math.min(1, offset / handoff);
		const t = 1 - (1 - u) ** 1.35;
		return { offset, transform: pose(t), t };
	});
	const gate = (live: boolean) => [
		{ opacity: live ? 0 : 1, offset: 0, easing: "steps(1,end)" },
		{ opacity: live ? 1 : 0, offset: handoff },
		{ opacity: live ? 1 : 0, offset: 1 },
	];
	move(frame, gate(true));
	move(daylight, [
		{ opacity: 0 },
		{ opacity: 0, offset: 0.09 },
		{ opacity: 1, offset: handoff - 0.035 },
		{ opacity: 1 },
	]);
	move(
		layer,
		poses.map(({ offset, transform }) => ({ offset, transform })),
	);
	move(layer, gate(false));
	move(art, [{ visibility: "hidden" }, { visibility: "hidden" }]);
	for (const el of [
		...document.querySelectorAll(
			"main>section:not(#work),footer,.plate:not(#" +
				source.id +
				"),.catalogue,.plate#" +
				source.id +
				" .index,.plate#" +
				source.id +
				" .story,#" +
				source.id +
				" .glints",
		),
		document.querySelector("header")!,
	]) {
		const bounds = el.getBoundingClientRect();
		if (bounds.top > innerHeight || bounds.bottom < 0) continue;
		move(el, [
			{ opacity: 1, transform: "none" },
			{
				opacity: 0,
				transform: index === 2 ? "translateY(-38px)" : "translateX(-32px)",
				offset: 0.41,
			},
			{ opacity: 0 },
		]);
	}
	if (index === 0) {
		const tray = document.createElement("div");
		tray.className = "deckWell";
		layer.prepend(tray);
		move(tray, [
			{ opacity: 0, transform: "scale(.88)" },
			{ opacity: 0, transform: "scale(.88)", offset: 0.36 },
			{ opacity: 1, transform: "scale(1)", offset: 0.68 },
			{ opacity: 1, transform: "scale(1)" },
		]);
		// Collapse the sleeve fan in print order, then register the player over the open case.
		source.querySelectorAll(".sleeves img").forEach((sleeve, n) => {
			const stop = 0.31 + n * 0.075;
			move(sleeve, [
				{ translate: "0px", opacity: 1 },
				{ translate: "-14% 5%", opacity: 1, offset: stop * 0.55 },
				{ translate: "52% 19%", opacity: 0, offset: stop },
				{ translate: "52% 19%", opacity: 0 },
			]);
		});
	}
	if (index === 1) {
		const reflection = document.createElement("i");
		layer.append(reflection);
		proxy.style.transformOrigin = "center";
		move(
			proxy,
			poses.map(({ offset, t }) => ({
				offset,
				transform:
					"translate(" +
					-31.28 * t +
					"%," +
					-24 * t +
					"%) rotate(" +
					-23 * t +
					"deg) scale(" +
					(1 + 0.84 * t) +
					"," +
					(1 + 0.6 * t) +
					")",
			})),
		);
		move(layer, [
			{ borderRadius: "53% 47% 48% 52% / 65% 62% 38% 35%" },
			{ borderRadius: "50%", offset: 0.62 },
			{ borderRadius: "50%" },
		]);
		move(layer, [
			{ boxShadow: getComputedStyle(layer).boxShadow },
			{
				offset: 0.68,
				boxShadow: "0 0 0 3px #464e61,0 0 0 9px #f2f9ff,0 0 0 15px #788593",
			},
			{ boxShadow: "0 0 0 3px #464e61,0 0 0 9px #f2f9ff,0 0 0 15px #788593" },
		]);
		move(reflection, [
			{ transform: "translateX(-100%)" },
			{ transform: "translateX(100%)", offset: 0.7 },
			{ transform: "translateX(100%)" },
		]);
	}
	if (index === 2) {
		// Keep the garden illustration in proportion when the landscape edge
		// moves onto Little Rill's narrow theatre. Follow the school's crop.
		const focus = x + roofX + "px " + (y + roofY) + "px";
		move(frame, [
			{ transformOrigin: focus, transform: "scale(" + zoom + ")" },
			{
				transformOrigin: focus,
				transform: "scale(" + zoom + ")",
				offset: handoff,
				easing: "cubic-bezier(.27,.25,.48,1)",
			},
			{ transformOrigin: focus, transform: "scale(1)" },
		]);
		// Compensate both object-fit crops. The source box and theatre have
		// different aspect ratios, especially across the portrait breakpoint.
		const ratio = print.naturalWidth / print.naturalHeight;
		const base = Math.max(b.width, b.height * ratio);
		const px = phone ? 0.72 : 0.5,
			py = phone ? 0.5 : 0.6;
		proxy.style.transformOrigin = "50% 50%";
		move(
			proxy,
			poses.map(({ offset, t }) => {
				const width = b.width + (w - b.width) * t,
					height = b.height + (h - b.height) * t;
				const cover = Math.max(width, height * ratio);
				const ax = (cover * b.width) / (base * width),
					ay = (cover * b.height) / (base * height);
				const cx = ((width - cover) * ((px - 0.5) * t) * b.width) / width;
				const cy =
					((height - cover / ratio) * ((py - 0.5) * t) * b.height) / height;
				return {
					offset,
					transform:
						"translate(" + cx + "px," + cy + "px) scale(" + ax + "," + ay + ")",
				};
			}),
		);
		// Open the paper edge into the actual theatre before ownership changes.
		const cut =
			"polygon(2% 45%,14% 25%,31% 18%,55% 12%,78% 8%,95% 24%,98% 53%,96% 72%,74% 86%,48% 93%,25% 88%,6% 73%)";
		const full =
			"polygon(0% 45%,0% 0%,31% 0%,55% 0%,78% 0%,100% 0%,100% 53%,100% 100%,74% 100%,48% 100%,25% 100%,0% 100%)";
		move(layer, [
			{ clipPath: cut },
			{ clipPath: cut, offset: 0.22 },
			{ clipPath: full, offset: handoff },
			{ clipPath: full },
		]);
		const boat = source.querySelector(".boat");
		if (boat)
			move(boat, [
				{ translate: "0px", opacity: 1 },
				{ translate: "7vw -1vh", opacity: 1, offset: 0.24 },
				{ translate: "14vw 4vh", opacity: 0, offset: 0.53 },
				{ translate: "14vw 4vh", opacity: 0 },
			]);
		const original = art.querySelector<HTMLImageElement>(".bird")!;
		const spot = original.getBoundingClientRect();
		const bird = original.cloneNode() as HTMLImageElement;
		bird.className = "flight";
		layer.after(bird);
		Object.assign(bird.style, {
			width: original.offsetWidth + "px",
			left: spot.left + (spot.width - original.offsetWidth) / 2 + "px",
			top: spot.top + (spot.height - original.offsetHeight) / 2 + "px",
		});

		move(bird, [
			{ transform: "rotate(-14deg)" },
			{ transform: "translate(-12vw,-9vh) rotate(-27deg)", offset: 0.38 },
			{
				transform: "translate(-34vw,-26vh) rotate(12deg)",
				opacity: 0,
				offset: 0.55,
			},
			{ opacity: 0, transform: "translate(-34vw,-26vh) rotate(12deg)" },
		]);
	}
	return {
		isLive: () =>
			(anim[0].effect?.getComputedTiming().progress ?? 0) >= handoff,
		finish() {
			for (const a of anim)
				if (a.playState === "running" || a.pending) a.finish();
		},
		playing: () => anim.some((a) => a.playState === "running"),
		finished: Promise.all(anim.map((a) => a.finished)),
		rewind() {
			for (const a of anim) a.reverse();
			return Promise.all(anim.map((a) => a.finished));
		},
		clear() {
			for (const a of anim) a.cancel();
			daylight.remove();
			layer.remove();
			frame.parentNode?.querySelector(".flight")?.remove();
		},
	};
}
