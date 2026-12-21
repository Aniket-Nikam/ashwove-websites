// Loaded by trusted standalone templates. No input or document content leaves the frame.
(() => {
	if (parent === window) return;
	const settings = document.currentScript?.dataset;
	const origin = document.referrer
		? new URL(document.referrer).origin
		: settings?.studio;
	if (!origin) return;
	const local = location.hostname === "127.0.0.1" && !settings?.home;
	const trusted = local
		? [
				"http://127.0.0.1:4310",
				"http://127.0.0.1:4320",
				"http://127.0.0.1:4330",
				"http://localhost:5173",
				"http://127.0.0.1:5173",
			]
		: [settings?.studio];
	if (
		!(
			settings?.home &&
			origin === location.origin &&
			location.hostname === "127.0.0.1"
		) &&
		(!trusted.includes(origin) || (!local && !origin.startsWith("https://")))
	)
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
		if (settings?.home && location.pathname === settings.home) {
			send("ash-progress");
			document.addEventListener(
				"load",
				(event) => {
					if (
						event.target instanceof HTMLImageElement &&
						event.target.closest(target)
					)
						send("ash-progress");
				},
				true,
			);
		}
		for (let n = 0; n < 120 && !document.querySelector(target); n++)
			await new Promise((r) => setTimeout(r, 25));
		const anchor = document.querySelector(target);
		if (location.pathname !== (settings?.home || "/") || !anchor) return;
		try {
			// Fetch the transition artwork while the garden initializes.
			const background =
				project === "little-rill" &&
				anchor.querySelector(".theatre-background");
			const poster = background ? new Image() : null;
			if (poster)
				poster.src = settings?.home
					? "/art/l/garden-desktop.webp"
					: new URL("garden-desktop.webp", background.src).href;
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
			// The poster and theatre depict different scenes. Carry the exact
			// poster through the cut, then lift its paper edge to uncover the stage.
			let paper;
			if (project === "little-rill") {
				// Never block a live garden on the optional studio transition poster.
				if (
					poster &&
					(!settings?.home || (poster.complete && poster.naturalWidth))
				) {
					paper = poster;
					paper.alt = "";
					Object.assign(paper.style, {
						position: "absolute",
						inset: "0",
						width: "100%",
						height: "100%",
						maxWidth: "none",
						objectFit: "cover",
						zIndex: "90",
						pointerEvents: "none",
						objectPosition: matchMedia("(max-width:650px)").matches
							? "72% 50%"
							: "50% 60%",
					});
					try {
						await paper.decode();
						anchor.append(paper);
					} catch {
						paper = undefined;
					}
				}
			}
			const critical = Array.from(
				anchor instanceof HTMLImageElement
					? [anchor]
					: anchor.querySelectorAll("img"),
			).filter((img) => {
				if (
					project === "vellum" &&
					anchor.querySelector(".shown") &&
					!img.matches(".shown")
				)
					return false;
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
			await Promise.all(
				critical.map((img) => {
					img.loading = "eager";
					return img.decode().catch((error) => {
						if (!img.naturalWidth) throw error;
					});
				}),
			);
			await new Promise((resolve) =>
				requestAnimationFrame(() => requestAnimationFrame(resolve)),
			);
			// The lens rotates about its centre. Its bounding box includes empty corners.
			function measureArt() {
				const b = anchor.getBoundingClientRect();
				if (project === "little-rill") return b;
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
			const surrounds =
				".unbox .hero>h1,.unbox .hero>.base,.package .lid,.cover>.headline,.cover>.rack,.cover>.down,.cover>.art>.object,.hero-copy,.paper-theatre .actor-play-bank,.paper-theatre .actor-bird-one";
			copy.textContent =
				surrounds + "{opacity:0!important;pointer-events:none!important}";
			const ease = document.createElement("style");
			ease.textContent =
				"@media(prefers-reduced-motion:no-preference){" +
				surrounds +
				"{transition:opacity 235ms ease-out!important}}";
			document.head.append(chrome, copy, ease);
			let sheet;
			const folded =
				"polygon(0% -30%,100% -30%,100% -25%,80% -18%,55% -8%,34% -12%,20% -9%,0% -2%)";
			const flat =
				"polygon(0% -30%,100% -30%,100% 102%,80% 109%,55% 119%,34% 115%,20% 118%,0% 125%)";
			function turnPaper(open, instant) {
				if (!paper) return;
				paper.style.objectPosition = matchMedia("(max-width:650px)").matches
					? "72% 50%"
					: "50% 60%";
				sheet?.cancel();
				if (
					instant ||
					!paper.animate ||
					matchMedia("(prefers-reduced-motion: reduce)").matches
				) {
					paper.style.visibility = open ? "hidden" : "visible";
					return;
				}
				paper.style.visibility = "visible";
				sheet = paper.animate([{ clipPath: flat }, { clipPath: folded }], {
					duration: open ? 435 : 415,
					easing: "cubic-bezier(.35,.09,.57,1)",
					fill: "both",
					direction: open ? "normal" : "reverse",
				});
			}

			addEventListener("message", (event) => {
				if (
					event.source === parent &&
					event.origin === origin &&
					event.data?.type === "ash-chrome"
				) {
					chrome.disabled = event.data.show === true;
					copy.disabled = chrome.disabled || event.data.copy === true;
					ease.disabled = chrome.disabled;
					turnPaper(copy.disabled, chrome.disabled);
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
