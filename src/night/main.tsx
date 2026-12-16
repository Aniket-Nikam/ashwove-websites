import { createRoot } from "react-dom/client";
import { useLayoutEffect, useState, useRef, useEffect } from "react";
import "@fontsource-variable/dm-sans/index.css";
import "@fontsource/italiana/latin.css";
import "../../studies/duet/shared.css";
import "../../studies/duet/garden.css";
import "./night.css";
import { Logo } from "./Logo";
import { Garden, Star } from "./Garden";
import { projects, Viewer, getStudy, type Project } from "./Viewer";
import { Business } from "./Business";
import { grain } from "./grain";
document.body.className = "garden";
history.scrollRestoration = "manual";
grain();
const links = [
	["roots", "Approach"],
	["work", "Work"],
	["studio", "Studio"],
	["fees", "Pricing"],
];
function Header({ study }: { study?: Project }) {
	const [open, toggle] = useState(false);
	const button = useRef<HTMLButtonElement>(null);
	const home = study ? "/" : "";
	useEffect(() => {
		if (!open) return;
		const ctrl = new AbortController();
		document.addEventListener(
			"keydown",
			(e) => {
				if (e.key === "Escape") {
					toggle(false);
					button.current?.focus();
				}
			},
			{ signal: ctrl.signal },
		);
		function outside(e: Event) {
			if (e.target instanceof Element && !e.target.closest("header"))
				toggle(false);
		}
		for (const t of ["focusin", "pointerdown"])
			document.addEventListener(t, outside, { signal: ctrl.signal });
		return () => ctrl.abort();
	}, [open]);
	return (
		<header>
			<a href={home + "#top"} className="signature">
				<Logo />
			</a>
			<button
				type="button"
				ref={button}
				aria-expanded={open}
				aria-controls="menu"
				onClick={() => toggle(!open)}
			>
				{open ? "Close" : "Menu"} <span>{open ? "−" : "+"}</span>
			</button>
			<nav id="menu" data-open={open}>
				{links.map(([id, name]) => (
					<a key={id} onClick={() => toggle(false)} href={home + "#" + id}>
						{name}
					</a>
				))}
			</nav>
			<a className="brief" href={home + "#start"} onClick={() => toggle(false)}>
				Start a project <span>↗</span>
			</a>
		</header>
	);
}
function initial() {
	return (
		getStudy() ||
		projects.find((p) => location.hash.endsWith(p.id)) ||
		projects.find((p) => history.state?.work === p.id) ||
		projects[0]
	);
}
function Portfolio({ study }: { study?: Project }) {
	const [p, set] = useState(initial);
	const [missing, error] = useState("");
	const [pending, wait] = useState("");
	const seq = useRef(0);
	const index = projects.indexOf(p);
	async function choose(next: Project) {
		const id = ++seq.current;
		error("");
		wait(next.id);
		try {
			const img = document.querySelector<HTMLImageElement>(
				'[data-id="' + next.id + '"] .source',
			)!;
			if (img.complete && !img.naturalWidth)
				img.src = "/art/" + next.art + ".webp?retry=" + id;
			await img.decode();
		} catch {
			if (id === seq.current) {
				error("Artwork unavailable. Choose again to retry.");
				wait("");
			}
			return;
		}
		if (id !== seq.current) return;
		set(next);
		wait("");
		history.replaceState({ ...history.state, work: next.id }, "");
	}
	useEffect(() => {
		function sync() {
			if (
				location.hash.startsWith("#explore-") ||
				projects.some((item) => location.hash === "#" + item.id)
			)
				set(initial());
		}
		addEventListener("hashchange", sync);
		return () => removeEventListener("hashchange", sync);
	}, []);
	const Heading = study ? "h1" : "h2";
	return (
		<>
			<section
				className={"collection " + (study ? "case" : "")}
				id="work"
				aria-label="Selected work"
			>
				<div className="illustrations">
					{(study ? [study] : projects).map((item) => (
						<div
							className="folioVisual"
							aria-hidden={p !== item}
							key={item.id}
							data-id={item.id}
						>
							<img
								className="source"
								src={"/art/" + item.art + ".webp"}
								alt={item.alt}
								onError={() => {
									if (item === p)
										error("Artwork unavailable. Choose again to retry.");
								}}
							/>
							{item === projects[2] && (
								<img className="bird" src="/art/l/paper-bird.webp" alt="" />
							)}
						</div>
					))}
				</div>
				<div className="index">
					<Heading>{study ? study.name : "Selected work"}</Heading>
					{study ? (
						<a href={"/#" + p.id}>← Selected work</a>
					) : (
						projects.map((piece, i) => (
							<button
								type="button"
								key={piece.id}
								aria-pressed={p === piece}
								aria-busy={pending === piece.id}
								onClick={() => choose(piece)}
							>
								<small>0{i + 1}</small>
								{i ? piece.name : "F–01 Frequency"}
							</button>
						))
					)}
				</div>
				<div className="story" aria-live="polite">
					<small>{p.type} · Studio concept</small>
					<p>{study ? p.goal : p.intro}</p>
					{missing && <span role="alert">{missing}</span>}
					<a
						className="action"
						href={"#explore-" + p.id}
						onClick={() => {
							seq.current++;
							wait("");
							history.replaceState(
								{
									...history.state,
									work: p.id,
									from: location.pathname + location.hash,
									y: scrollY,
								},
								"",
							);
						}}
					>
						Explore website ↗
					</a>
					<a
						onClick={() => {
							if (!study)
								history.replaceState(
									{ ...history.state, work: p.id, caseOrigin: scrollY },
									"",
								);
						}}
						href={study ? "#notes" : "/work/" + p.id}
					>
						{study ? "Design notes ↓" : "Case study ↗"}
					</a>
				</div>
			</section>
			{study && (
				<section className="notes spread" id="notes">
					<div>
						<img
							className="detail"
							src={"/art/" + p.detail + ".webp"}
							alt={p.detailAlt}
						/>
					</div>
					<div>
						<div className="eyebrow">Inside the work　/　0{index + 1}</div>
						<h2>
							{["Sleeve to sound", "At the mirror", "A day in paper"][index]}
						</h2>
						<p>{p.decision}</p>
						<p>{p.result}</p>
						<details>
							<summary>How it works</summary>
							<p>{p.tech}</p>
						</details>
						<a href={"/work/" + projects[(index + 1) % 3].id}>
							Next case · {projects[(index + 1) % 3].name} →
						</a>
						<br />
						<a href={"/#" + p.id}>← Selected work</a>
					</div>
				</section>
			)}
		</>
	);
}
function App() {
	const study = getStudy();
	const [kept, set] = useState<number[]>(() => history.state?.kept ?? [0]);
	useLayoutEffect(() => {
		history.replaceState({ ...history.state, kept }, "");
	}, [kept]);
	useLayoutEffect(() => {
		const reduce = matchMedia("(prefers-reduced-motion: reduce)");
		const all = Array.from(
			document.querySelectorAll<HTMLElement>("main section"),
		);
		const garden = document.querySelector<HTMLElement>(".habitat");
		const work = document.getElementById("work")!;
		const bloom = garden?.querySelector<HTMLElement>(".sun");
		const branches = document.querySelector(".branches");
		let raf = 0;
		function draw() {
			raf = 0;
			let current = "top";
			const height = innerHeight;
			for (const s of all)
				if (s.getBoundingClientRect().top < height * 0.4) current = s.id;
			for (const a of document.querySelectorAll("header a")) {
				if (a.getAttribute("href") === "#" + current)
					a.setAttribute("aria-current", "location");
				else a.removeAttribute("aria-current");
			}
			const depth = (s: Element) => {
				const f = Math.max(
					0,
					Math.min(1, 1 - s.getBoundingClientRect().top / height),
				);
				return String(reduce.matches ? Math.round(f) : f);
			};
			const q = depth(work);
			if (garden) {
				const p = depth(all[1]);
				if (bloom && branches && innerWidth > 740) {
					const branch = branches.getBoundingClientRect();
					const progress = Number(p);
					const ease = progress * progress * (3 - 2 * progress);
					const drop = 1 - (1 - progress) ** 3;
					const destination =
						branch.bottom - all[1].getBoundingClientRect().top;
					const x = (branch.left - innerWidth * 0.81) * ease;
					const y =
						(destination - height * 0.23) * drop +
						Math.min(0, all[1].getBoundingClientRect().top);
					bloom.style.transform =
						"translate(-50%,-50%) translate(" +
						x +
						"px," +
						y +
						"px) rotate(" +
						-45 * progress +
						"deg) scale(" +
						(1 - 0.59 * drop) +
						")";
					bloom.style.opacity = String(
						Math.max(0.06, 1 - Math.sin(Math.PI * progress) ** 2 * 0.99),
					);
				} else if (bloom) {
					bloom.style.removeProperty("transform");
					bloom.style.removeProperty("opacity");
				}
				garden.style.setProperty("--p", p);
				garden.style.setProperty("--q", q);
				all[0].style.setProperty("--p", p);
				garden.hidden = work.getBoundingClientRect().bottom < 0;
			}
			work.style.setProperty("--q", q);
			document.body.classList.toggle("away", scrollY > 85);
		}
		const update = () => {
			if (!raf) raf = requestAnimationFrame(draw);
		};
		const go = () => {
			const key = location.hash.slice(1);
			if (
				!study &&
				history.state?.caseOrigin &&
				performance
					.getEntriesByType("navigation")
					.some(
						(n) => (n as PerformanceNavigationTiming).type === "back_forward",
					)
			)
				scrollTo({ top: history.state.caseOrigin, behavior: "instant" });
			else if (projects.some((p) => p.id === key || key === "explore-" + p.id))
				work.scrollIntoView({ behavior: "instant" });
			else
				document.getElementById(key)?.scrollIntoView({ behavior: "instant" });
			draw();
		};
		go();
		addEventListener("scroll", update, { passive: true });
		addEventListener("resize", update);
		reduce.addEventListener("change", update);
		return () => {
			removeEventListener("scroll", update);
			removeEventListener("resize", update);
			reduce.removeEventListener("change", update);
			cancelAnimationFrame(raf);
		};
	}, [study]);
	return (
		<>
			<a className="skip" href="#work">
				Skip to selected work
			</a>
			<Header study={study} />
			<main>
				<svg
					width="0"
					height="0"
					style={{ position: "absolute" }}
					aria-hidden="true"
				>
					<defs>
						<clipPath id="cut" clipPathUnits="objectBoundingBox">
							<path d="M.02 .45 Q.1 .26 .24 .22 L.27 .17 .32 .18 Q.46 .02 .56 .12 Q.71 .04 .82 .13 L.85 .1 .95 .24 .93 .34 Q1 .48 .97 .66 L.99 .69 Q.9 .87 .74 .86 Q.61 .99 .44 .92 L.39 .94 .32 .89 Q.09 .91 .06 .73 L.02 .68 .04 .6Z" />
						</clipPath>
					</defs>
				</svg>
				{!study && <Garden kept={kept} set={set} />}
				<Portfolio study={study} />
				{!study && <Business kept={kept} set={set} />}
				<footer>
					<img className="last" src="/night/moon.webp" alt="" />
					<div className="eyebrow">Independent website redesign studio</div>
					<a href={study ? "/#top" : "#top"}>
						<Logo />
					</a>
					<p>A new life for an existing site.</p>
					<a href={study ? "/#start" : "#start"}>Start a project ↗</a>　
					<a href={study ? "#work" : "#top"}>Back to top ↑</a>
				</footer>
			</main>
			<Viewer />
		</>
	);
}
createRoot(document.getElementById("root")!).render(<App />);
