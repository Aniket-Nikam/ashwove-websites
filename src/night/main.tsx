import { Closing } from "./Cultivation";
import { createRoot } from "react-dom/client";
import { useLayoutEffect, useState, useRef, useEffect } from "react";
import "@fontsource-variable/dm-sans/index.css";
import "@fontsource/italiana/latin.css";
import "../../studies/duet/shared.css";
import "../../studies/duet/garden.css";
import "./night.css";
import "./flow.css";
import "./finish.css";
import "./polish.css";
import { Exhibition } from "./Exhibition";
import { Logo } from "./Logo";
import { Garden } from "./Garden";
import { projects, Viewer, getStudy, type Project } from "./Viewer";
import { Business } from "./Business";
import { grain } from "./grain";
document.body.className = "garden";
history.scrollRestoration = "manual";
grain();
const links = [
	["roots", "Services"],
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
				Contact us
			</a>
		</header>
	);
}
function Portfolio({ study }: { study?: Project }) {
	const p = study!;
	const index = projects.indexOf(p);
	return (
		<>
			<Exhibition study={study} />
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
	useLayoutEffect(() => {
		if (!study) return;
		document.title = study.name + " — Ashwove Studio";
		document
			.querySelector('meta[name="description"]')
			?.setAttribute("content", study.intro);
	}, [study]);
	const [kept, set] = useState<number[]>(() => history.state?.kept ?? []);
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
		const tracks = document.querySelectorAll<HTMLElement>(
			".plate,#studio,#fees,#start,#roots,footer",
		);
		const mobile = matchMedia("(max-width:740px)");
		const phases = Array.from(
			document.querySelectorAll<HTMLElement>("#studio .phase"),
		);
		const smooth = (x: number) => {
			const v = Math.min(1, Math.max(0, x));
			return v * v * (3 - 2 * v);
		};
		let raf = 0;
		let lastSection = "";
		function draw() {
			raf = 0;
			let current = "top";
			const height = innerHeight;
			// Read geometry together before changing inherited properties or navigation state.
			const workTop = work.getBoundingClientRect().top;
			const rootTop = garden ? all[1].getBoundingClientRect().top : 0;
			const branch = mobile.matches ? null : branches?.getBoundingClientRect();
			const bounds = Array.from(tracks, (piece) => ({
				piece,
				b: piece.getBoundingClientRect(),
			}));
			const tops = mobile.matches
				? phases.map((el) => el.getBoundingClientRect().top)
				: [];
			const away = scrollY > 85;
			for (const s of all)
				if (s.getBoundingClientRect().top < height * 0.4) current = s.id;
			if (current !== lastSection)
				for (const a of document.querySelectorAll("header a")) {
					if (a.getAttribute("href") === "#" + current)
						a.setAttribute("aria-current", "location");
					else a.removeAttribute("aria-current");
				}
			lastSection = current;
			const depth = (top: number) => {
				const f = Math.max(0, Math.min(1, 1 - top / height));
				return String(reduce.matches ? Math.round(f) : f);
			};
			for (const [i, top] of tops.entries()) {
				phases[i].style.setProperty(
					"--sprout",
					String(reduce.matches ? 1 : smooth((0.9 - top / height) / 0.38)),
				);
			}
			const q = depth(workTop);
			for (const { piece, b } of bounds) {
				const t = (height - b.top) / (height + b.height);
				// Stage motion at the outer edges. Reading and interaction stay still in the centre.
				const entry = smooth((height - b.top) / (0.48 * height));
				const exit = smooth(b.bottom / (0.33 * height));
				const settled = reduce.matches ? 1 : Math.min(entry, exit);
				piece.style.setProperty("--edge", String(1 - settled));
				piece.style.setProperty(
					"--traverse",
					String(
						reduce.matches
							? 0
							: smooth((t - 0.61) / 0.37) - smooth((0.4 - t) / 0.38),
					),
				);
				if (piece.id === "studio")
					piece.style.setProperty(
						"--growth",
						String(reduce.matches ? 1 : smooth((t - 0.12) / 0.39)),
					);
			}
			if (garden && !mobile.matches) {
				const p = depth(rootTop);
				if (bloom && branch && innerWidth > 740) {
					const progress = Number(p);
					const ease = progress * progress * (3 - 2 * progress);
					const drop = 1 - (1 - progress) ** 3;
					const destination = branch.bottom - rootTop;
					const x = (branch.left - innerWidth * 0.81) * ease;
					const y = (destination - height * 0.23) * drop + Math.min(0, rootTop);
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
				garden.hidden = workTop < -height * 0.3;
			} else if (garden && (garden.hidden || garden.hasAttribute("style"))) {
				garden.hidden = false;
				garden.removeAttribute("style");
				bloom?.removeAttribute("style");
				all[0].style.removeProperty("--p");
			}
			work.style.setProperty("--q", q);
			document.body.classList.toggle("away", away);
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
				document
					.getElementById(key.replace("explore-", ""))
					?.scrollIntoView({ behavior: "instant", block: "center" });
			else
				document.getElementById(key)?.scrollIntoView({ behavior: "instant" });
			draw();
		};
		go();
		const observer = new ResizeObserver(update);
		for (const phase of phases) observer.observe(phase);
		addEventListener("scroll", update, { passive: true });
		addEventListener("resize", update);
		reduce.addEventListener("change", update);
		return () => {
			observer.disconnect();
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
				{!study && <Garden />}
				<Portfolio study={study} />
				{!study && <Business kept={kept} set={set} />}
				<Closing study={!!study} kept={study ? [0, 1, 2] : kept} />
			</main>
			<Viewer />
		</>
	);
}
createRoot(document.getElementById("root")!).render(<App />);
