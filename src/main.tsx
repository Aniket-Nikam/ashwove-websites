import { createRoot } from "react-dom/client";
import "@fontsource/italiana/latin.css";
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
				<svg viewBox="0 0 60 42" aria-hidden="true">
					{Array.from({ length: 6 }, (_, i) => (
						<path
							key={i.toString()}
							d={`M 1 ${39 - i * 2} Q 18 46 ${30 + i} 3 Q ${34 + i} ${-2 + i} ${39 + i * 2} 28 T 59 25 Q 48 14 13 27`}
						/>
					))}
				</svg>
				Ashwove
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
				Start a project ↗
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
						Ashwove
						<br />
						<i>Studio</i>
					</h1>
					<p>
						Independent website design
						<br />& development studio
					</p>
				</div>
				<p className="unwind">
					One studio.
					<br />
					<i>Three different worlds.</i>
				</p>
				<a className="scroll" href="#work">
					↓　Selected work
				</a>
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
				Ashwove Studio <a href="/#start">Plan a website ↗</a>
				<a href="#root">Top ↑</a>
			</footer>
			<Viewer />
		</>
	);
}
const root = document.getElementById("root");
if (root) createRoot(root).render(<App />);
