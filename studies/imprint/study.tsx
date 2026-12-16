import { createRoot } from "react-dom/client";
import { useState, useRef, useLayoutEffect } from "react";
import "@fontsource-variable/dm-sans/index.css";
import { Wordmark } from "../../src/Brand";
import { offers, price } from "../../src/catalog";
import { line, print, type Letter } from "./letters";
import "./study.css";
const turn = "http://127.0.0.1:4310/";
const pageCounts = [1, 4, 8, 12];
const options = ["home", "starter", "pro", "advanced"];
const clamp = (n: number) => Math.max(0, Math.min(n, 1));
const ease = (n: number) => clamp(n) ** 2 * (3 - 2 * clamp(n));
function blend(a: Letter, b: Letter, t: number) {
	const mix = (x: number, y: number) => x * (1 - t) + y * t;
	return {
		c: a.c,
		x: mix(a.x, b.x),
		y: mix(a.y, b.y),
		w: mix(a.w, b.w),
		h: mix(a.h, b.h),
		slope: mix(a.slope, b.slope),
		dx: mix(a.dx, b.dx),
		dy: mix(a.dy, b.dy),
	};
}
function scene(w: number, h: number, p: number, value: string, count: number) {
	const narrow = w / h <= 0.92;
	const a = narrow
		? [
				...line(
					"RED",
					0.055 * w,
					0.232 * h,
					0.79 * w,
					0.21 * h,
					(-0.071 * h) / w,
					0.046 * w,
					0.038 * h,
					0.2,
				),
				...line(
					"ESIGN",
					0.05 * w,
					0.518 * h,
					0.838 * w,
					0.189 * h,
					(-0.093 * h) / w,
					0.04 * w,
					0.029 * h,
					0.14,
				),
			]
		: line(
				"REDESIGN",
				0.045 * w,
				0.374 * h,
				0.833 * w,
				0.414 * h,
				(-0.204 * h) / w,
				0.038 * w,
				0.104 * h,
				0.32,
			);
	const b = narrow
		? [
				...line(
					"FRE",
					0.055 * w,
					0.216 * h,
					0.66 * w,
					0.158 * h,
					(-0.078 * h) / w,
					0.034 * w,
					0.03 * h,
					0.2,
				),
				...line(
					"QUENCY",
					0.05 * w,
					0.416 * h,
					0.855 * w,
					0.133 * h,
					(-0.061 * h) / w,
					0.024 * w,
					0.027 * h,
					0.15,
				),
			]
		: line(
				"FREQUENCY",
				0.048 * w,
				0.235 * h,
				0.862 * w,
				0.287 * h,
				(-0.108 * h) / w,
				0.033 * w,
				0.061 * h,
				0.19,
			);
	const lift = (count - 1) / 11;
	const c = narrow
		? line(
				value,
				0.055 * w,
				0.195 * h,
				0.79 * w,
				0.167 * h,
				(-0.049 * h) / w,
				(0.021 + 0.019 * lift) * w,
				(0.015 + 0.04 * lift) * h,
				0.22,
			)
		: line(
				value,
				0.045 * w,
				0.263 * h,
				0.51 * w,
				0.307 * h,
				(-0.082 * h) / w,
				(0.013 + 0.013 * lift) * w,
				(0.027 + 0.055 * lift) * h,
				0.15,
			);
	if (p < 1) {
		const result = [blend(a[0], b[1], ease(p)), blend(a[1], b[2], ease(p))];
		for (const [i, l] of a.entries())
			if (i >= 2) {
				const t = ease((p - (i - 2) * 0.024) / 0.55);
				if (t < 1)
					result.push(
						blend(
							l,
							{
								...l,
								y: l.y - h,
								dx: l.dx * 2,
								w: l.w * 0.42,
								x: l.x + w * 0.19,
							},
							t,
						),
					);
			}
		for (const [i, l] of b.entries())
			if (i !== 1 && i !== 2) {
				const t = ease((p - 0.106 - i * 0.021) / 0.698);
				if (t > 0)
					result.push(
						blend({ ...l, y: l.y + h, x: l.x - w * 0.12, dx: 0 }, l, t),
					);
			}
		return result;
	}
	const k = p - 1;
	const result: Letter[] = [];
	for (const [i, l] of b.entries()) {
		const t = ease((k - i * 0.024) / 0.695);
		if (t < 1)
			result.push(blend(l, { ...l, x: l.x + w * 0.38, y: l.y - h, dy: 0 }, t));
	}
	for (const [i, l] of c.entries()) {
		const t = ease((k - i * 0.028) / 0.735);
		if (t > 0) result.push(blend({ ...l, y: l.y + h, dx: l.dx * 2 }, l, t));
	}
	return result;
}
const linear =
	"(prefers-reduced-motion: reduce), (max-height: 710px), (max-width: 319px), (min-aspect-ratio: 2/1), (min-aspect-ratio: 92/100) and (max-width: 930px)";
function Study() {
	const [flow, setFlow] = useState(() => matchMedia(linear).matches);
	useLayoutEffect(() => {
		const mode = matchMedia(linear);
		const update = () => setFlow(mode.matches);
		mode.addEventListener("change", update);
		return () => mode.removeEventListener("change", update);
	}, []);
	const [index, select] = useState(1),
		[active, activate] = useState(0);
	const offer = offers[options[index]];
	const page = useRef<HTMLDivElement>(null);
	useLayoutEffect(() => {
		// A repeatable two-tone print grain, generated once. No remote texture.
		const tile = document.createElement("canvas");
		tile.width = tile.height = 170;
		const pen = tile.getContext("2d")!;
		const pixels = pen.createImageData(170, 170);
		let seed = 27;
		for (let i = 0; i < pixels.data.length; i += 4) {
			seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
			const ink = seed >>> 31 ? 255 : 0;
			pixels.data.set([ink, ink, ink, (seed >>> 24) % 16], i);
		}
		pen.putImageData(pixels, 0, 0);
		page.current?.style.setProperty("--grain", "url(" + tile.toDataURL() + ")");
	}, []);
	useLayoutEffect(() => {
		const stage = page.current!;
		const count = pageCounts[index];
		if (flow) {
			stage.querySelectorAll("section").forEach((el) => {
				el.inert = false;
				el.removeAttribute("style");
			});
			const planes = stage.querySelectorAll("canvas");
			const render = () => {
				planes.forEach((canvas, i) => {
					const w = canvas.clientWidth;
					const h = w * 0.655,
						dpr = Math.min(devicePixelRatio, 2);
					canvas.width = Math.round(w * dpr);
					canvas.height = Math.round(h * dpr);
					const pieces = scene(w, h, i, "$" + offer.price, count);
					print(canvas.getContext("2d")!, pieces, dpr, count);
				});
			};
			render();
			const ro = new ResizeObserver(render);
			ro.observe(stage);
			return () => ro.disconnect();
		}
		const canvas = stage.querySelector("canvas")!;
		const ctx = canvas.getContext("2d")!;
		// When navigating by keyboard, carry focus to the new composition
		// only after reaching its exact scroll position.
		let target = "";
		const follow = (event: MouseEvent) => {
			if (event.detail !== 0 || !(event.target instanceof Element)) return;
			target = event.target.closest("a")?.hash || "";
		};
		stage.addEventListener("click", follow);
		const started = performance.now();

		let raf = 0,
			previous = "";
		const draw = () => {
			raf = 0;
			const w = stage.clientWidth,
				h = stage.clientHeight,
				dpr = Math.min(devicePixelRatio, 2);
			const raw = Math.min(2, Math.max(0, scrollY / h));
			const p = raw;
			const press = p === 2 ? ease((performance.now() - started) / 340) : 1;
			if (press < 1) raf = requestAnimationFrame(draw);
			const key = [w, h, p, dpr, press].join();
			if (previous === key) return;
			previous = key;
			if (
				canvas.width !== Math.round(w * dpr) ||
				canvas.height !== Math.round(h * dpr)
			) {
				canvas.width = Math.round(w * dpr);
				canvas.height = Math.round(h * dpr);
			}
			ctx.resetTransform();
			ctx.clearRect(0, 0, canvas.width, canvas.height);
			const pieces = scene(w, h, p, "$" + offer.price, count);
			if (press < 1)
				for (const l of pieces) {
					l.dx *= 0.12 + 0.88 * press;
					l.dy *= 0.12 + 0.88 * press;
				}
			print(ctx, pieces, dpr, count);
			const n = Math.round(p);
			activate(n);
			stage.querySelectorAll("section").forEach((el, i) => {
				const dist = p - i;
				el.inert = n !== i || Math.abs(dist) > 0.33;
				el.style.visibility = Math.abs(dist) > 0.5 ? "hidden" : "visible";
				el.style.opacity = String(1 - ease(Math.abs(dist) * 2.75));
				el.style.translate = "0 " + -dist * 23 + "svh";
			});
			if (
				target &&
				Math.abs(n - p) < 0.001 &&
				target === ["#opening", "#work", "#pricing"][n]
			) {
				stage.querySelectorAll("section")[n].focus({ preventScroll: true });
				target = "";
			}
			const deck = stage.querySelector<HTMLElement>(".deck")!;
			const t = p - 1;
			deck.style.transform =
				"translate(" +
				Math.abs(t) * Math.abs(t) * 205 +
				"%," +
				Math.abs(t) * 102 +
				"%) rotate(" +
				(-13 + 36 * t) +
				"deg)";
		};
		const update = () => {
			if (!raf) raf = requestAnimationFrame(draw);
		};
		draw();
		addEventListener("scroll", update, { passive: true });
		addEventListener("resize", update);
		return () => {
			stage.removeEventListener("click", follow);
			cancelAnimationFrame(raf);
			removeEventListener("scroll", update);
			removeEventListener("resize", update);
		};
	}, [index, offer, flow]);
	return (
		<main>
			<div className={flow ? "space linear" : "space"} ref={page}>
				<header>
					<a href="#opening" aria-label="Ashwove home">
						<Wordmark />
					</a>
					<nav>
						<a
							href="#work"
							aria-current={!flow && active === 1 ? "location" : undefined}
						>
							Work
						</a>
						<a
							href="#pricing"
							aria-current={!flow && active === 2 ? "location" : undefined}
						>
							Pricing
						</a>
					</nav>
					<a
						className="project"
						href={turn + "#start"}
						target="_blank"
						rel="noreferrer"
					>
						Start a project <span>↗</span>
					</a>
				</header>
				{!flow && (
					<>
						<canvas />
						<img
							className="deck"
							src="/art/f/f01.webp"
							alt={active === 1 ? "Silver F–01 cassette player" : ""}
						/>
					</>
				)}
				<section
					tabIndex={-1}
					id={flow ? "opening" : undefined}
					aria-labelledby="title"
				>
					{flow && <canvas />}
					<h1 id="title" className="sr">
						Website redesign by Ashwove
					</h1>
					<div className="opening">
						<span className="mark" aria-hidden="true" />
						<p>
							Website redesign for
							<br />
							people who have
							<br />
							outgrown their site.
						</p>
					</div>
					<a className="move" href="#work">
						Selected work <b>↓</b>
					</a>
				</section>
				<section
					tabIndex={-1}
					id={flow ? "work" : undefined}
					className="work"
					aria-labelledby="example"
				>
					{flow && (
						<div className="still">
							<canvas />
							<img src="/art/f/f01.webp" alt="Silver F–01 cassette player" />
						</div>
					)}
					<h2 className="sr" id="example">
						Selected work — F–01 Frequency
					</h2>
					<div className="workcopy">
						<small>Selected work　/　01</small>
						<h3>
							F–01 <span>Frequency</span>
						</h3>
						<p>
							What if a product page could play music? Pick a tape and hear the
							player for yourself.
						</p>
						<a
							className="enter"
							href={turn + "#frequency"}
							target="_blank"
							rel="noreferrer"
						>
							Open project <b>↗</b>
						</a>
						<a
							className="more"
							href={turn + "work/frequency"}
							target="_blank"
							rel="noreferrer"
						>
							Case study ↗
						</a>
					</div>
					<a className="move" href="#pricing">
						Pricing <b>↓</b>
					</a>
				</section>
				<section
					tabIndex={-1}
					id={flow ? "pricing" : undefined}
					className="fees"
					aria-labelledby="scope"
				>
					{flow && <canvas />}{" "}
					{index === 3 && <span className="from">From</span>}
					<div className="choice">
						<h2 id="scope">
							How many
							<br className="desktop" /> pages?
						</h2>
						<fieldset className="steps" aria-label="Number of pages">
							{options.map((id, i) => (
								<button
									key={id}
									type="button"
									aria-pressed={i === index}
									onClick={() => select(i)}
								>
									{["Homepage", "Up to 4", "Up to 8", "Up to 12"][i]}
								</button>
							))}
						</fieldset>
						<div aria-live="polite" className="estimate">
							<div>
								<h3>{offer.name}</h3>
								<strong>{price(offer)} USD</strong>
							</div>
							<p>{offer.description}</p>
							<p>{offer.terms}</p>
						</div>
						<a
							className="enter"
							href={turn + "#services"}
							target="_blank"
							rel="noreferrer"
						>
							All fees & terms <b>↗</b>
						</a>
					</div>
					<a className="move" href="#opening">
						Return <b>↑</b>
					</a>
				</section>
			</div>
			{!flow && (
				<div className="anchors" aria-hidden="true">
					<div id="opening" />
					<div id="work" />
					<div id="pricing" />
				</div>
			)}
		</main>
	);
}
createRoot(document.getElementById("root")!).render(<Study />);
