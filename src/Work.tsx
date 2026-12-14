import { choreograph, type Rect } from "./motion";
import { useEffect, useRef, useState } from "react";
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
export const study = projects.find(
	(p) => location.pathname === "/work/" + p.id,
);
type Project = (typeof projects)[number];
const art = (name: string) => "/art/" + name + ".webp";
function Artwork({ p }: { p: Project }) {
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
					loading={study ? "eager" : "lazy"}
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
	return (
		<article className={"project " + p.id} id={p.id}>
			<Artwork p={p} />
			<div className="caption">
				<span>{p.type}　/　Studio concept</span>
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
		(p) => location.hash === "#explore-" + p.id && (!study || p === study),
	);
export function Viewer() {
	const [project, set] = useState(current);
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
		<Portal
			key={project.id + version}
			p={project}
			done={() => set(current())}
		/>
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
	useEffect(() => {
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
			child = dialog.querySelector("iframe"),
			copy = dialog.querySelector(".bridge");
		if (!frame || !copy || !child) return;
		if (!(copy instanceof HTMLImageElement)) return;
		copy.src = img.currentSrc || img.src;
		const duration =
			matchMedia("(prefers-reduced-motion: reduce)").matches || !frame.animate
				? 0
				: 1;
		let target: Rect = [0, 0, innerWidth, innerHeight];
		let active: ReturnType<typeof choreograph> | undefined;
		let byHistory = false;
		dialog.showModal();
		document.body.style.overflow = "hidden";
		let dead = false,
			closing = false,
			opened = false,
			loaded = false,
			ok = false;
		const abort = new AbortController();
		const timeout = setTimeout(fail, 8500);
		function fail() {
			if (!dead && !closing && !opened) {
				dead = true;
				status("error");
			}
		}
		async function play(reverse: boolean) {
			if (i === 0)
				child?.contentWindow?.postMessage(
					{ type: "ash-deck", hidden: true },
					new URL(url).origin,
				);
			active?.clear();
			if (
				!duration ||
				!source ||
				!frame ||
				!dialog ||
				!(copy instanceof HTMLImageElement)
			)
				return;
			let run: ReturnType<typeof choreograph> | undefined;
			try {
				active = run = choreograph(
					{ stage: dialog, source, frame, copy, target, index: i },
					reverse,
				);
				await active.finished;
			} catch {
				run?.clear();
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
					{ type: "ash-deck", hidden: false },
					new URL(url).origin,
				);
				frame.style.opacity = "1";
				active?.clear();
				status("open");
			}
		}
		function receive(e: MessageEvent) {
			if (e.source !== child?.contentWindow || e.origin !== new URL(url).origin)
				return;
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
			target = [r[0], r[1], r[2], r[3]];
			Promise.all([
				copy instanceof HTMLImageElement ? copy.decode() : null,
				...Array.from(
					dialog?.querySelectorAll<HTMLImageElement>(".piece img") || [],
					(el) => el.decode(),
				),
			])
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
				if (dead && !dialog.open) return;
				if (!byHistory)
					history.replaceState(null, "", location.pathname + "#" + p.id);
				done();
				source
					.querySelector<HTMLAnchorElement>(".action")
					?.focus({ preventScroll: true });
			};
			if (dead || !opened || !duration || !frame.animate) return finish();
			status("leaving");
			play(true).then(finish);
		};
		return () => {
			dead = true;
			clearTimeout(timeout);
			abort.abort();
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
			<div className="piece" aria-hidden="true">
				{i === 2 && <img src={art("l/garden-stage")} alt="" />}
			</div>
			<div className="piece" aria-hidden="true">
				{i === 2 && <img src={art("l/garden-stage")} alt="" />}
			</div>
			<img className="bridge" src={art(p.art)} alt="" />
			<div className="aperture" key={attempt}>
				<iframe title={p.name} inert={state !== "open"} />
			</div>
			<div className="bar">
				<button
					className="return"
					type="button"
					onClick={() => close.current()}
				>
					<img src="/favicon.svg" alt="" />
					Back to Ashwove
				</button>
				<span>
					{state === "loading"
						? "Opening " + p.name
						: "Demo · Use fictional details"}
				</span>
			</div>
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
