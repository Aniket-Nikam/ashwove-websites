import { createRoot } from "react-dom/client";
import "@fontsource/italiana/latin.css";
import { Wordmark } from "./Brand";
import "@fontsource-variable/dm-sans/index.css";
import "./style.css";
import { Thread } from "./Thread";
import { useState, useEffect, useRef } from "react";
import { Work, Viewer, study } from "./Work";
import { Studio } from "./Studio";
import { Planner } from "./Planner";
import "./work.css";
import "./studio.css";
function Header() {
	const [active, set] = useState("");
	const [solid, fill] = useState(!!study);
	const menu = useRef<HTMLDetailsElement>(null);
	useEffect(() => {
		function update() {
			fill(!!study || scrollY > 30);
			set(
				study
					? "work"
					: ["start", "studio", "services", "work"].find(
							(k) =>
								(document.getElementById(k)?.getBoundingClientRect().top ??
									Infinity) <
								innerHeight * 0.4,
						) || "",
			);
		}
		function close(e: Event) {
			if (
				menu.current &&
				!(e.target instanceof Element && e.target.closest("summary"))
			)
				menu.current.open = false;
		}
		function closeMenu(e: KeyboardEvent) {
			if (e.key === "Escape" && menu.current?.open) {
				close(e);
				menu.current.querySelector("summary")?.focus();
			}
		}
		update();
		addEventListener("scroll", update);
		addEventListener("click", close);
		addEventListener("keydown", closeMenu);
		return () => {
			removeEventListener("scroll", update);
			removeEventListener("click", close);
			removeEventListener("keydown", closeMenu);
		};
	}, []);
	const links = (
		<nav>
			{Object.entries({
				work: "Work",
				services: "Services & pricing",
				studio: "Studio",
			}).map(([k, v]) => (
				<a
					key={k}
					aria-current={active === k ? "location" : undefined}
					href={"/#" + k}
				>
					{v}
				</a>
			))}
		</nav>
	);
	return (
		<header className={solid ? "solid" : ""}>
			<a className="logo" href="/">
				<Wordmark />
			</a>
			{links}
			<details ref={menu}>
				<summary>Menu</summary>
				{links}
			</details>
			<a
				aria-current={active === "start" ? "location" : undefined}
				className="cta"
				href="/#start"
			>
				Start a project
			</a>
		</header>
	);
}
function Opening() {
	return (
		<div className="lead">
			<section className="hero">
				<Thread />
				<div className="title">
					<h1>
						<Wordmark />
						<span>Studio</span>
					</h1>
					<p>
						Independent web design
						<br />& development studio.
					</p>
				</div>
				<p className="unwind">
					Selected work
					<br />
					<i>Three studio concepts</i>
				</p>
				<a className="scroll" href="#work">
					Selected work
				</a>
				<label className="tuner">
					Wave tension
					<input
						type="range"
						min="-50"
						max="50"
						defaultValue="0"
						onChange={(e) =>
							window.dispatchEvent(
								new CustomEvent("tension", { detail: e.target.valueAsNumber }),
							)
						}
					/>
				</label>
			</section>
		</div>
	);
}

function Home() {
	const [id, select] = useState("starter");
	return (
		<main>
			<Opening />
			<Work />
			<Studio select={select} />
			<Planner id={id} select={select} />
		</main>
	);
}
function App() {
	useEffect(() => {
		if (study) document.title = study.name + " — Ashwove Studio";
		const target = document.getElementById(location.hash.slice(1));
		if (target) target.scrollIntoView();
	}, []);
	return (
		<>
			<Header />
			{study ? (
				<Work />
			) : location.pathname === "/" ? (
				<Home />
			) : (
				<main className="paper">
					<h2>Page unavailable</h2>
					<a href="/">Return to Ashwove →</a>
				</main>
			)}
			<footer>
				<div className="selvedge" aria-hidden="true">
					<svg
						aria-hidden="true"
						viewBox="0 0 800 200"
						preserveAspectRatio="none"
					>
						{Array.from({ length: 48 }, (_, n) => (
							<path
								key={String(n)}
								d={`M-5 ${120 + n * 1.6} C${200 + n * 3} ${190 - n * 3} 440 ${-18 + n * 4} 560 ${105 - n} S710 ${160 - n * 2} 810 ${40 + n * 2}`}
							/>
						))}
					</svg>
				</div>
				<Wordmark />
				<a className="cta" href="/#start">
					Plan a website
				</a>
				<a href="#root">Top ↑</a>
			</footer>
			<Viewer />
		</>
	);
}
const root = document.getElementById("root");
if (root) createRoot(root).render(<App />);
