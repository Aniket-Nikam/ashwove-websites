import { createRoot } from "react-dom/client";
import { useState, useRef, useLayoutEffect, useEffect } from "react";
import "@fontsource-variable/dm-sans/index.css";
import "@fontsource/italiana/latin.css";
import { bloom } from "./botany";
import { Proof, Screen } from "./proof";
import "./shared.css";
import "./garden.css";
import "./proof.css";
const isProof = location.pathname.startsWith("/proof");
const turn = "http://127.0.0.1:4310/";
export const works = [
	{
		id: "frequency",
		name: "F–01 Frequency",
		art: "/art/f/f01.webp",
		type: "Portable audio",
		alt: "Silver cassette deck with orange tape",
		focus:
			"Let listeners play the product before they read the specifications.",
	},
	{
		id: "vellum",
		name: "VELLUM",
		art: "/art/v/13020889.webp",
		type: "Beauty atelier",
		alt: "Crimson manicure in the atelier portrait",
		focus: "Carry a choice of colour into a personal salon appointment plan.",
	},
	{
		id: "little-rill",
		name: "Little Rill",
		art: "/art/l/garden-desktop.webp",
		type: "Kindergarten",
		alt: "Paper garden beside the school",
		focus: "Follow a school day from the garden to planning a first visit.",
	},
];
function Flower({
	seed,
	petals = 6,
	name,
}: {
	seed: number;
	petals?: number;
	name: string;
}) {
	const ref = useRef<HTMLCanvasElement>(null);
	useLayoutEffect(() => {
		const el = ref.current;
		if (el) bloom(el, seed, petals);
	}, [seed, petals]);
	const res = name === "sun" ? 1360 : name === "moon" ? 1100 : 640;
	return (
		<canvas className={"bloom " + name} ref={ref} width={res} height={res} />
	);
}
const sequence = (size: number) => Array.from({ length: size }, (_, i) => i);
function Star({ points = 19 }: { points?: number }) {
	return (
		<svg aria-hidden="true" viewBox="-25 -25 50 50" className="star">
			{sequence(points).map((i) => (
				<path
					key={(i * 360) / points}
					d="M-1.8 -7 Q-4 -23 0 -24 Q4 -23 1.8 -7 Z"
					transform={"rotate(" + (i * 360) / points + ")"}
					fill="currentColor"
				/>
			))}
		</svg>
	);
}
const roots = [
	["Brand", "Your logo, voice and recognisable details"],
	["Content", "Pages, images and search-friendly addresses"],
	["Systems", "Your CMS, forms and existing integrations"],
];
function Fern({ side }: { side: string }) {
	return (
		<svg className={"fern " + side} aria-hidden="true" viewBox="0 0 300 640">
			<path
				d="M150 640Q40 322 193 4"
				stroke="#a2c7ff"
				strokeWidth="2"
				fill="none"
			/>
			{sequence(38).map((i) => {
				const v = i / 38,
					u = 1 - v;
				const x = 150 * u * u + 80 * u * v + 193 * v * v;
				const size = Math.sin(v * Math.PI) ** 0.76;
				const side = i % 2 ? 1 : -1;
				return (
					<g
						key={x}
						transform={
							"translate(" +
							x +
							" " +
							(640 - v * 636) +
							") scale(" +
							side * size +
							" " +
							size +
							") rotate(" +
							(-4 - i * 0.51) +
							")"
						}
					>
						<path
							d="M0 0Q36 -67 143 -91Q65 -10 0 0"
							fill="#8edaff35"
							stroke="#a0cbff"
							strokeWidth=".65"
						/>
						{sequence(13).map((n) => (
							<path
								key={35 + n * 2.5}
								fill="none"
								stroke="#99d5ff85"
								strokeWidth=".5"
								d={
									"M0 0 Q" + (35 + n * 2.5) + " " + (-67 + n * 4.7) + " 143 -91"
								}
							/>
						))}
					</g>
				);
			})}
		</svg>
	);
}
function Garden() {
	const [kept, set] = useState([0]);
	const brief =
		"ASHWOVE / Redesign discovery notes\n\nPlease assess what can be preserved from my current website.\n" +
		roots
			.filter((_, i) => kept.includes(i))
			.map(([name, detail]) => name + " — " + detail)
			.join("\n") +
		"\n\nTo discuss: current URL, visitor goals, access, dependencies and scope.\nLocal draft only. Nothing sent.";
	return (
		<>
			<header>
				<a href="#top" className="signature">
					<Star /> Ashwove
				</a>
				<nav>
					<a href="#work">Work</a>
					<a href="#roots">Approach</a>
				</nav>
				<a
					className="brief"
					href={turn + "#start"}
					target="_blank"
					rel="noreferrer"
				>
					Start a project <span>↗</span>
				</a>
			</header>
			<div className="habitat" aria-hidden="true">
				<svg
					aria-hidden="true"
					className="stems"
					viewBox="0 0 1440 1000"
					preserveAspectRatio="none"
				>
					<defs>
						<linearGradient id="vein">
							<stop stopColor="#9fcbff" />
							<stop offset="1" stopColor="#4457c9" />
						</linearGradient>
					</defs>
					<g fill="none" stroke="url(#vein)" strokeWidth="4">
						<path d="M-100 1200 Q460 1050 206 819 M1124 257 C1230 620 826 805 782 1230" />
					</g>
				</svg>
				<Flower seed={9} name="moon" petals={7} />
				<Flower seed={4} name="sun" petals={5} />
				<Fern side="north" />
				<Fern side="south" />
				<div className="dust">
					{sequence(80).map((i) => (
						<i
							key={(i * 61.17) % 100}
							style={{
								left: ((i * 61.17) % 100) + "%",
								top: ((i * i * 2.62) % 100) + "%",
								width: (i % 4) + 1 + "px",
							}}
						/>
					))}
				</div>
			</div>
			<section id="top" className="first">
				<div className="title">
					<div className="eyebrow">Independent website redesign studio</div>
					<h1>Ashwove</h1>
					<p>A new life for an existing site.</p>
				</div>
				<a className="descend" href="#roots">
					<Star points={12} />
					Begin at the roots<span>↓</span>
				</a>
			</section>
			<section id="roots" className="roots">
				<div className="rootTitle">
					<div className="eyebrow">Discovery　 /　 Your redesign brief</div>
					<h2>
						What should
						<br />
						we keep?
					</h2>
					<p>
						Choose what already works. We’ll check what can carry over before
						planning the redesign.
					</p>
				</div>
				<div className="specimens">
					<svg
						className="branches"
						viewBox="0 0 160 300"
						preserveAspectRatio="none"
						aria-hidden="true"
					>
						{roots.map(([label], i) => (
							<g key={label} data-live={kept.includes(i)}>
								<path
									d={
										"M2 300 C 74 232 2 " +
										(45 + i * 90) +
										" 160 " +
										(30 + i * 94)
									}
								/>
							</g>
						))}
					</svg>
					{roots.map(([name, desc], i) => (
						<button
							type="button"
							key={name}
							aria-pressed={kept.includes(i)}
							onClick={() =>
								set(
									kept.includes(i) ? kept.filter((n) => i !== n) : [...kept, i],
								)
							}
						>
							<Star points={9 + i * 5} />
							<span>
								{name}
								<small>{desc}</small>
							</span>
							<b>{kept.includes(i) ? "✓" : "+"}</b>
						</button>
					))}
					<div className="save">
						<a
							download="Ashwove-discovery.txt"
							href={
								"data:text/plain;charset=utf-8," + encodeURIComponent(brief)
							}
						>
							Save notes <span>↓</span>
						</a>
						<span aria-live="polite">{kept.length} selected · Local draft</span>
					</div>
				</div>
				<a className="toWork" href="#work">
					Explore selected work　↘
				</a>
			</section>
		</>
	);
}
export function Portfolio() {
	const [n, set] = useState(0);
	const piece = works[n];
	return (
		<section id="work" className="collection" aria-label="Selected work">
			<div className="folioVisual" key={piece.id} data-id={piece.id}>
				{isProof && <Screen src={piece.art} artwork />}
				<img src={piece.art} alt={piece.alt} />
				{piece.id === "little-rill" && (
					<img className="bird" alt="" src="/art/l/paper-bird.webp" />
				)}
			</div>
			<div className="index">
				<h2>Selected work</h2>
				{works.map((w, i) => (
					<button
						aria-pressed={i === n}
						type="button"
						key={w.id}
						onClick={() => set(i)}
					>
						<small>0{i + 1}</small>
						{w.name}
					</button>
				))}
			</div>
			<div className="story" aria-live="polite">
				{isProof && <h3>{piece.name}</h3>}
				<small>{piece.type}</small>
				<p>{piece.focus}</p>
				<a
					target="_blank"
					rel="noreferrer"
					href={turn + "#explore-" + piece.id}
				>
					Explore website ↗
				</a>
				<a target="_blank" rel="noreferrer" href={turn + "work/" + piece.id}>
					Case study ↗
				</a>
			</div>
			{isProof ? (
				<a className="return" href="#rates">
					Estimate a redesign ↓
				</a>
			) : (
				<a className="return" href="#top">
					Top ↑
				</a>
			)}
		</section>
	);
}
function App() {
	useLayoutEffect(() => {
		document.title = "Ashwove — " + (isProof ? "Proof" : "Night Garden");
		document.body.className = isProof ? "proof" : "garden";
		const reduced = matchMedia("(prefers-reduced-motion: reduce)");
		const sections = Array.from(document.querySelectorAll("section"));
		let raf = 0;
		const draw = () => {
			raf = 0;
			const offsets = sections.map(
				(s) => s.getBoundingClientRect().top / innerHeight,
			);
			const p = Math.max(0, Math.min(1, 1 - offsets[1]));
			const q = Math.max(0, Math.min(1, 1 - offsets[2]));
			document.body.style.setProperty(
				"--p",
				String(reduced.matches ? Math.round(p) : p),
			);
			document.body.style.setProperty(
				"--q",
				String(reduced.matches ? Math.round(q) : q),
			);
			document.querySelectorAll('header a[href^="#"]').forEach((a) => {
				const i = sections.findIndex(
					(s) => "#" + s.id === a.getAttribute("href"),
				);
				if (i === (q > 0.6 ? 2 : p > 0.6 ? 1 : 0))
					a.setAttribute("aria-current", "location");
				else a.removeAttribute("aria-current");
			});
		};
		const update = () => {
			if (!raf) raf = requestAnimationFrame(draw);
		};
		draw();
		addEventListener("scroll", update, { passive: true });
		addEventListener("resize", update);
		reduced.addEventListener("change", update);
		document
			.getElementById(location.hash.slice(1))
			?.scrollIntoView({ behavior: "instant" });
		return () => {
			removeEventListener("scroll", update);
			removeEventListener("resize", update);
			reduced.removeEventListener("change", update);
			cancelAnimationFrame(raf);
		};
	}, []);
	useEffect(() => {
		const c = document.createElement("canvas");
		c.width = c.height = 142;
		const ctx = c.getContext("2d");
		if (!ctx) return;
		const data = ctx.createImageData(142, 142);
		for (let i = 0; i < data.data.length; i += 4) {
			const value = Math.random() < 0.5 ? 0 : 255;
			data.data.set([value, value, value, Math.random() * 29], i);
		}
		ctx.putImageData(data, 0, 0);
		document.documentElement.style.setProperty(
			"--paper",
			"url(" + c.toDataURL() + ")",
		);
	}, []);
	return (
		<main>
			{isProof ? (
				<Proof />
			) : (
				<>
					<Garden />
					<Portfolio />
				</>
			)}
		</main>
	);
}
createRoot(document.getElementById("root")!).render(<App />);
