// Loaded by trusted standalone templates. No input or document content leaves the frame.
(() => {
	if (parent === window || !document.referrer) return;
	const origin = new URL(document.referrer).origin;
	const settings = document.currentScript?.dataset;
	const local = location.hostname === "127.0.0.1";
	const trusted = local
		? [
				"http://127.0.0.1:4310",
				"http://127.0.0.1:4320",
				"http://localhost:5173",
				"http://127.0.0.1:5173",
			]
		: [settings?.studio];
	if (!trusted.includes(origin) || (!local && !origin.startsWith("https://")))
		return;
	const project = local
		? {
				4313: "frequency",
				4312: "vellum",
				4314: "little-rill",
				4315: "little-rill",
			}[location.port]
		: settings?.project;
	const target = {
		frequency: ".lift img",
		vellum: ".mirror .lens",
		"little-rill": ".paper-theatre",
	}[project];
	if (typeof target !== "string") return;
	const send = (type, rect) => parent.postMessage({ type, rect }, origin);
	addEventListener("keydown", (event) => {
		if (
			event.key === "Escape" &&
			!event.defaultPrevented &&
			!document.querySelector("dialog[open]")
		)
			send("ash-return");
	});
	async function prepare() {
		for (let n = 0; n < 120 && !document.querySelector(target); n++)
			await new Promise((r) => setTimeout(r, 25));
		const anchor = document.querySelector(target);
		if (location.pathname !== "/" || !anchor) return;
		try {
			if (target === ".paper-theatre" && !anchor.dataset.ready)
				await new Promise((resolve) =>
					document.addEventListener("gardenready", resolve, { once: true }),
				);
			// The external page keeps its packaging animation. Here the live deck is the shared anchor.
			if (project === "frequency")
				for (const a of document.getAnimations()) {
					if (
						[
							"open-case",
							"present",
							"rock",
							"slip",
							"draw-out",
							"register",
						].includes(a.animationName)
					)
						a.finish();
				}
			if (project === "vellum") {
				for (const motion of anchor.getAnimations({ subtree: true }))
					if (motion.animationName === "develop") motion.finish();
			}
			const critical = Array.from(document.images).filter((img) => {
				const b = img.getBoundingClientRect();
				return (
					img === anchor ||
					(b.width > 0 &&
						b.height > 0 &&
						b.bottom > 0 &&
						b.top < innerHeight &&
						getComputedStyle(img).visibility !== "hidden")
				);
			});
			await Promise.all([
				document.fonts.ready,
				...critical.map((img) => img.decode()),
			]);
			await new Promise((resolve) =>
				requestAnimationFrame(() => requestAnimationFrame(resolve)),
			);
			// The lens rotates about its centre. Its bounding box includes empty corners.
			function measureArt() {
				const b = anchor.getBoundingClientRect();
				if (project !== "vellum") return b;
				const width = anchor.offsetWidth,
					height = anchor.offsetHeight;
				return {
					x: b.x + (b.width - width) / 2,
					y: b.y + (b.height - height) / 2,
					width,
					height,
					bottom: b.bottom,
					top: b.top,
				};
			}
			const { x, y, width, height } = measureArt();
			if (!width || !height) return send("ash-failed");
			// Keep navigation in layout, outside the animated crop.
			const chrome = document.createElement("style");
			chrome.textContent =
				"header,nav{visibility:hidden!important} *,*::after,*::before{animation-play-state:paused!important}";
			const copy = document.createElement("style");
			copy.textContent =
				".unbox .hero>h1,.unbox .hero>.base,.cover>.headline,.cover>.rack,.cover>.down,.cover>.art>.object{visibility:hidden!important}";
			document.head.append(chrome, copy);
			addEventListener("message", (event) => {
				if (
					event.source === parent &&
					event.origin === origin &&
					event.data?.type === "ash-chrome"
				) {
					chrome.disabled = event.data.show === true;
					copy.disabled = chrome.disabled || event.data.copy === true;
				}
			});
			send("ash-ready", [x, y, width, height]);
			let timer;
			const measure = () => {
				clearTimeout(timer);
				timer = setTimeout(() => {
					const b = measureArt();
					send(
						"ash-bounds",
						b.width && b.bottom > 0 && b.top < innerHeight
							? [b.x, b.y, b.width, b.height]
							: [0, 0, innerWidth, innerHeight],
					);
				}, 32);
			};
			addEventListener("resize", measure);
			addEventListener("scroll", measure);
			measure();
		} catch {
			send("ash-failed");
		}
	}
	if (document.readyState !== "loading") prepare();
	else addEventListener("DOMContentLoaded", prepare, { once: true });
})();
