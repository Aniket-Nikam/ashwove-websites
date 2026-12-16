import { choreograph } from "./motion";
import {
	useLayoutEffect,
	useCallback,
	useEffect,
	useRef,
	useState,
} from "react";
export const projects = [
	{
		id: "frequency",
		name: "F–01 FREQUENCY",
		type: "Analogue audio",
		port: 4311,
		art: "f/f01",
		detail: "f/print0",
		alt: "Silver F–01 cassette player with orange tape",
		detailAlt: "Heat Signal cassette sleeve",
		intro:
			"A product you can play. Open the box, choose a tape and listen as the reels turn.",
		goal: "For listeners who miss the ritual of putting on a record, the product page doubles as a listening desk.",
		decision:
			"Orange sleeve graphics carry the choice of music from the design guide into the player. Pressing Play drives the reels from the actual playback clock. The waveform samples the sound as it plays.",
		result:
			"A product team can explain the controls and let a visitor try them before making a decision. The four sleeves link directly to their own tape selections.",
		tech: "HTML, CSS, JavaScript, native audio and Web Audio. Compact transport controls keep the desk usable on touch screens. Reduced motion skips the unpacking. Track credits are in the listening room.",
	},
	{
		id: "vellum",
		name: "VELLUM",
		type: "Beauty atelier",
		port: 4312,
		art: "v/13020889",
		detail: "v/15491629",
		alt: "Red manicure and matching lip colour reflected in the atelier mirror",
		detailAlt: "Crimson nail finish on champagne satin",
		intro:
			"A salon consultation starts at the mirror. Try a shade, change the finish and plan treatments together.",
		goal: "For salon visitors, a treatment name can be hard to picture. We start with the look a person wants to leave with.",
		decision:
			"Reflections move between portrait, bottle and sample. The Colour Atelier opens physical swatches into a fan. Touch or arrow keys bring a shade forward and announce its name.",
		result:
			"Clients can combine compatible services and see how removal changes the total time and cost. A brow treatment skips nail preferences. The plan is a demonstration and reserves no time.",
		tech: "React, TypeScript, GSAP and CSS. The swatch fan accepts a thumb slide or a tap. The plan stays in browser memory as visitors move through the consultation.",
	},
	{
		id: "little-rill",
		name: "Little Rill",
		type: "Kindergarten",
		port: 8091,
		art: "l/garden-desktop",
		detail: "l/stories",
		alt: "Children exploring the stream below a garden school",
		detailAlt: "Children reading together beneath a tree",
		intro:
			"An illustrated school day for curious families. Follow the garden path into programmes, learning spaces and a visit plan.",
		goal: "Families choosing a kindergarten need to imagine an ordinary morning. A paper garden gives children and adults a place to explore together.",
		decision:
			"The stream carries the eye from the children to the school. Turning storybook spreads shows the rhythm of the day. Families can also go straight to programme information or visit planning.",
		result:
			"School staff can maintain content in WordPress. The visit flow demonstrates how to collect an enquiry in a local test environment. It does not book a real school visit.",
		tech: "A native PHP theme, WordPress blocks, MariaDB, CSS and JavaScript. A portrait garden keeps the stream and children in frame on phones. Island navigation gives parents a direct route through the story.",
	},
];
export const getStudy = () =>
	projects.find((p) => location.pathname === "/work/" + p.id);
type Project = (typeof projects)[number];
const art = (name: string) => "/art/" + name + ".webp";
function Artwork({ p }: { p: Project }) {
	const study = getStudy();
	return (
		<div className="art">
			<picture>
				{p.port === 8091 && (
					<source media="(max-width:650px)" srcSet={art("l/garden-mobile")} />
				)}
				<img
					className="source"
					src={art(p.art)}
					alt={p.alt}
					loading={study || location.hash.endsWith(p.id) ? "eager" : "lazy"}
				/>
			</picture>
			{p.port === 4311 &&
				[0, 1, 2, 3].map((n) => (
					<img
						key={n}
						className="sleeve"
						alt=""
						src={art("f/print" + n)}
						loading="lazy"
					/>
				))}
			{p.port === 4312 && (
				<img className="swatch" src={art(p.detail)} alt={p.detailAlt} />
			)}
		</div>
	);
}
function Presentation({ p }: { p: Project }) {
	const study = getStudy();
	return (
		<article className={"project " + p.id} id={p.id}>
			<Artwork p={p} />
			<div className="caption">
				<span className="index">
					<b>0{projects.indexOf(p) + 1}</b>
					{p.type}　/　Studio concept
				</span>
				{study ? <h1>{p.name}</h1> : <h2>{p.name}</h2>}
				<p>{study ? p.goal : p.intro}</p>
				<div className="actions">
					<a className="action" href={"#explore-" + p.id}>
						Explore website
					</a>
					{!study && (
						<a href={"/work/" + p.id}>
							<span className="leaf" aria-hidden="true" />
							View case study
						</a>
					)}
				</div>
			</div>
		</article>
	);
}
export function Work() {
	const study = getStudy();
	useEffect(() => {
		const nodes = Array.from(
			document.querySelectorAll<HTMLElement>(".project"),
		);
		function update() {
			for (const node of nodes) {
				const b = node.getBoundingClientRect();
				if (b.top < innerHeight && b.bottom > 0)
					node.style.setProperty(
						"--travel",
						String((b.top + b.height / 2 - innerHeight / 2) / innerHeight),
					);
			}
		}
		update();
		addEventListener("scroll", update);
		addEventListener("resize", update);
		return () => {
			removeEventListener("scroll", update);
			removeEventListener("resize", update);
		};
	}, []);
	if (!study)
		return (
			<section id="work" aria-label="Selected work">
				{projects.map((p) => (
					<Presentation key={p.id} p={p} />
				))}
			</section>
		);
	const index = projects.indexOf(study);
	return (
		<main className="study">
			<Presentation p={study} />
			<section className="notes">
				<img src={art(study.detail)} alt={study.detailAlt} />
				<div>
					{[
						[
							"The listening desk",
							"From sleeve to sound",
							"Playback engineering",
						],
						[
							"The mirror",
							"From shade to appointment",
							"The consultation engine",
						],
						["A day in paper", "Planning a visit", "Built for school staff"],
					][index].map((title, i) => (
						<div key={title}>
							<small>
								0{i + 1}　/　{["Perspective", "Experience", "Construction"][i]}
							</small>
							<h2>{title}</h2>
							<p>{[study.decision, study.result, study.tech][i]}</p>
						</div>
					))}
					<a href={"/#" + study.id}>← Back to selected work</a>
				</div>
			</section>
			<div className="neighbors">
				{[2, 1].map((n) => {
					const p = projects[(index + n) % 3];
					return (
						<a key={n} href={"/work/" + p.id}>
							{n === 2 ? "← Previous" : "Next →"}
							<br />
							{p.name}
						</a>
					);
				})}
			</div>
		</main>
	);
}
const current = () =>
	projects.find(
		(p) =>
			location.hash === "#explore-" + p.id && (!getStudy() || p === getStudy()),
	);
export function Viewer() {
	const [project, set] = useState(current);
	const complete = useCallback(() => set(current()), []);
	const [version, restart] = useState(0);
	useEffect(() => {
		const sync = () => {
			const next = current();
			if (!next && document.querySelector("dialog[open]"))
				window.dispatchEvent(new Event("ash-history-exit"));
			else {
				if (next && document.querySelector("dialog[data-state=leaving]"))
					restart((v) => v + 1);
				set(next);
			}
		};
		addEventListener("hashchange", sync);
		return () => removeEventListener("hashchange", sync);
	}, []);
	return project ? (
		<Portal key={project.id + version} p={project} done={complete} />
	) : null;
}
function Portal({ p, done }: { p: Project; done: () => void }) {
	const ref = useRef<HTMLDialogElement>(null);
	const [state, status] = useState("loading");
	useEffect(() => {
		if (state === "open")
			ref.current?.querySelector("button")?.focus({ preventScroll: true });
	}, [state]);
	const [attempt, retry] = useState(0);
	const i = projects.indexOf(p);
	const url = "http://127.0.0.1:" + [4313, 4312, 4314][i] + "/";
	const close = useRef(() => {});
	useLayoutEffect(() => {
		const dialog = ref.current;
		const source = document.getElementById(p.id);
		if (!dialog || !source) return;
		const img = source.querySelector("img");
		if (!img) return;
		if (
			source.getBoundingClientRect().bottom < 120 ||
			source.getBoundingClientRect().top > innerHeight - 120
		)
			source.scrollIntoView({ block: "center" });
		const frame = dialog.querySelector<HTMLElement>(".aperture"),
			child = dialog.querySelector("iframe");
		if (!frame || !child) return;
		if (attempt)
			for (const item of source.querySelectorAll("img"))
				if (item.complete && !item.naturalWidth) {
					const retryUrl = new URL(item.currentSrc || item.src);
					retryUrl.searchParams.set("retry", String(attempt));
					const portrait = item.closest("picture")?.querySelector("source");
					if (portrait && matchMedia(portrait.media).matches)
						portrait.srcset = retryUrl.href;
					else item.src = retryUrl.href;
				}
		if (source.hasAttribute("data-closed")) source.scrollIntoView();
		const reduced = matchMedia("(prefers-reduced-motion: reduce)");
		let active: ReturnType<typeof choreograph> | undefined;
		let byHistory = false;
		const place = () => {
			const b = source.querySelector(".action")!.getBoundingClientRect();
			dialog.style.setProperty("--button-x", Math.max(0, b.x) + "px");
			dialog.style.setProperty(
				"--button-y",
				Math.max(0, Math.min(innerHeight - b.height, b.y)) + "px",
			);
			dialog.style.setProperty("--button-width", b.width + "px");
			dialog.style.setProperty("--button-height", b.height + "px");
		};
		dialog.showModal();
		document.body.style.overflow = "hidden";
		let dead = false,
			closing = false,
			opened = false,
			loaded = false,
			ok = i === 2;
		const abort = new AbortController();
		place();
		addEventListener("resize", place, { signal: abort.signal });
		function restoreIfOutside() {
			const action = source?.querySelector(".action")?.getBoundingClientRect();
			if (action && (action.top < 80 || action.bottom > innerHeight))
				source?.querySelector(".action")?.scrollIntoView({ block: "center" });
		}
		addEventListener("resize", restoreIfOutside, { signal: abort.signal });

		const timeout = setTimeout(fail, 8500);
		function fail() {
			if (!dead && !closing && !opened) {
				dead = true;
				status("error");
			}
		}
		let generation = 0;
		let landmark = [0, 0, innerWidth, innerHeight];
		function show(live: boolean) {
			if (!live) restoreIfOutside();
			if (frame) frame.style.visibility = live ? "visible" : "hidden";
		}
		async function play(reverse: boolean) {
			const key = ++generation;
			active?.clear();
			const swap = () => show(!reverse);
			if (!dialog || reduced.matches || !dialog.animate) {
				swap();
				return;
			}
			try {
				if (!frame || !source) return;
				show(true);
				active = choreograph(frame, source, i, landmark, reverse);
				// Release the destination copy once its full area has cleared the mirror crop.
				if (i !== 2 && !reverse) {
					const reveal = () => {
						if (dead || closing || key !== generation || !active?.playing())
							return;
						const progress = frame
							.getAnimations()[0]
							?.effect?.getComputedTiming().progress;
						if (progress != null && progress > 0.93)
							child?.contentWindow?.postMessage(
								{ type: "ash-chrome", copy: true },
								new URL(url).origin,
							);
						else requestAnimationFrame(reveal);
					};
					requestAnimationFrame(reveal);
				}
				await active.finished;
				if (key === generation && !dead) swap();
			} catch {
				if (key === generation && !dead) swap();
			} finally {
				if (key === generation) active?.clear();
			}
		}
		async function ready() {
			if (!ok || !loaded || dead || closing || opened) return;
			opened = true;
			clearTimeout(timeout);
			status("entering");
			await play(false);
			if (frame && !closing && !dead) {
				child?.contentWindow?.postMessage(
					{ type: "ash-chrome", show: true },
					new URL(url).origin,
				);
				status("open");
			}
		}
		function receive(e: MessageEvent) {
			if (e.source !== child?.contentWindow || e.origin !== new URL(url).origin)
				return;
			if (
				e.data?.type === "ash-bounds" &&
				Array.isArray(e.data.rect) &&
				e.data.rect.length === 4 &&
				e.data.rect.every(Number.isFinite)
			) {
				landmark = e.data.rect;
				return;
			}
			if (e.data?.type === "ash-return") {
				close.current();
				return;
			}
			if (e.data?.type === "ash-failed") {
				fail();
				return;
			}
			const r = e.data?.rect;
			if (
				e.data?.type !== "ash-ready" ||
				!Array.isArray(r) ||
				r.length !== 4 ||
				!r.every(Number.isFinite)
			)
				return;
			landmark = r;
			Promise.all(
				Array.from(source?.querySelectorAll("img") || [], (el) => el.decode()),
			)
				.then(() => {
					loaded = true;
					ready();
				})
				.catch(fail);
		}
		function back() {
			byHistory = true;
			close.current();
		}
		addEventListener("message", receive);
		addEventListener("ash-history-exit", back);
		child.src = url;
		if (i !== 2)
			fetch("/ready/" + i + "?attempt=" + attempt, { signal: abort.signal })
				.then((r) => {
					if (!r.ok) return fail();
					ok = true;
					ready();
				})
				.catch(fail);
		close.current = () => {
			if (closing) return;
			closing = true;
			const finish = () => {
				if (!dialog.open) return;
				show(false);
				if (!byHistory)
					history.replaceState(null, "", location.pathname + "#" + p.id);
				dialog.close();
				done();
				source
					.querySelector<HTMLAnchorElement>(".action")
					?.focus({ preventScroll: true });
			};
			if (
				dead ||
				!opened ||
				reduced.matches ||
				!frame.animate ||
				frame.style.visibility !== "visible"
			)
				return finish();
			child.contentWindow?.postMessage(
				{ type: "ash-chrome", show: false },
				new URL(url).origin,
			);
			status("leaving");
			if (active?.playing()) {
				generation++;
				const interrupted = active;
				interrupted
					.rewind()
					.then(() => {
						if (!dead) {
							show(false);
							interrupted.clear();
							finish();
						}
					})
					.catch(() => {
						if (!dead) finish();
					});
			} else play(true).then(finish);
		};
		return () => {
			dead = true;
			clearTimeout(timeout);
			abort.abort();
			generation++;
			active?.clear();
			removeEventListener("message", receive);
			removeEventListener("ash-history-exit", back);
			document.body.style.overflow = "";
			dialog.close();
		};
	}, [attempt, i, p, url, done]);
	return (
		<dialog
			ref={ref}
			aria-label={p.name}
			onCancel={(e) => {
				e.preventDefault();
				close.current();
			}}
			data-state={state}
			data-project={p.id}
		>
			<div className="aperture" key={attempt}>
				<iframe title={p.name} inert={state !== "open"} />
			</div>
			{state === "open" && (
				<div className="bar">
					<button
						className="return"
						type="button"
						onClick={() => close.current()}
					>
						<img src="/favicon.svg" alt="" />
						Back to Ashwove
					</button>
					<span>Demo · Use fictional details</span>
				</div>
			)}
			{(state === "loading" || state === "error") && (
				<div className="waiting">
					<span role="status">
						{state === "loading"
							? "Preparing " + p.name
							: "Preview unavailable"}
					</span>
					<button type="button" onClick={() => close.current()}>
						Cancel
					</button>
				</div>
			)}
			{state === "error" && (
				<div className="failure" role="alert">
					The preview couldn’t open.{" "}
					<button
						type="button"
						onClick={() => {
							status("loading");
							retry(attempt + 1);
						}}
					>
						Retry
					</button>{" "}
					<a href={"http://127.0.0.1:" + p.port + "/"}>Open directly ↗</a>
				</div>
			)}
		</dialog>
	);
}
