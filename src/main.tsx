import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import "@fontsource/italiana/latin.css";
import { Wordmark } from "./Brand";
import "@fontsource-variable/dm-sans/index.css";
import "./style.css";
import { Folio } from "./Folio";
import { useState, useLayoutEffect, useEffect, useRef } from "react";
import { Work, Viewer, getStudy, projects } from "./Work";
import { Studio } from "./Studio";
import { Planner } from "./Planner";
import "./work.css";
import "./studio.css";
function Header() {
	const study = getStudy();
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
	}, [study]);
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
function Home({ visible }: { visible: boolean }) {
	const [id, select] = useState("starter");
	return (
		<main hidden={!visible}>
			{visible && (
				<>
					<Folio />
					<Work />
				</>
			)}
			<Studio select={select} />
			<Planner id={id} select={select} />
		</main>
	);
}
function App() {
	const [route, setRoute] = useState(location.pathname);
	const study = getStudy();
	useEffect(() => {
		function sync() {
			flushSync(() => setRoute(location.pathname));
		}
		function visit(e: MouseEvent) {
			if (
				e.defaultPrevented ||
				e.button ||
				e.ctrlKey ||
				e.shiftKey ||
				e.metaKey ||
				e.altKey ||
				!(e.target instanceof Element)
			)
				return;
			const a = e.target.closest("a");
			if (
				!a ||
				a.origin !== location.origin ||
				a.target ||
				a.pathname === location.pathname ||
				a.hasAttribute("download")
			)
				return;
			e.preventDefault();
			history.pushState(null, "", a.href);
			sync();
		}
		addEventListener("click", visit);
		addEventListener("popstate", sync);
		return () => {
			removeEventListener("click", visit);
			removeEventListener("popstate", sync);
		};
	}, []);
	useLayoutEffect(() => {
		document.title =
			route !== "/" && study
				? study.name + " — Ashwove Studio"
				: "Ashwove Studio — Website redesign";
		const target = document.getElementById(location.hash.slice(1));
		if (target) target.scrollIntoView();
		else scrollTo(0, 0);
		const heading = study
			? document.querySelector<HTMLElement>(".study h1")
			: target?.querySelector<HTMLElement>("h2");
		if (heading && !location.hash.startsWith("#explore-")) {
			heading.tabIndex = -1;
			heading.focus({ preventScroll: true });
		}
	}, [route, study]);
	return (
		<>
			<Header key={"header" + route} />
			<Home visible={route === "/"} />
			{study ? (
				<Work key={route} />
			) : route === "/" ? null : (
				<main className="paper">
					<h2>Page unavailable</h2>
					<a href="/">Return to Ashwove →</a>
				</main>
			)}
			<footer>
				<div className="endpapers">
					{projects.map((p, i) => (
						<a href={"/#" + p.id} key={p.id}>
							<img src={"/art/" + p.detail + ".webp"} loading="lazy" alt="" />
							<span>
								0{i + 1}　{p.name}
							</span>
						</a>
					))}
				</div>
				<Wordmark />
				<a className="cta" href="/#start">
					Plan a redesign
				</a>
				<a href="#root">Top ↑</a>
			</footer>
			<Viewer key={"viewer" + route} />
		</>
	);
}
const root = document.getElementById("root");
if (root) createRoot(root).render(<App />);
