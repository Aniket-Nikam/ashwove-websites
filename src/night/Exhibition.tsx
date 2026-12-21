import { useState } from "react";
import { projects, type Project } from "./Viewer";
import { Star } from "./Garden";

function Plate({ p, study }: { p: Project; study: boolean }) {
	const [broken, fail] = useState(false);
	const i = projects.indexOf(p);
	function warmArtwork() {
		if (
			import.meta.env.VITE_PROJECT_COPIES !== "yes" ||
			document.getElementById("warm-" + p.id)
		)
			return;
		const connection = (
			navigator as Navigator & { connection?: { saveData?: boolean } }
		).connection;
		if (connection?.saveData) return;
		const link = document.createElement("link");
		link.id = "warm-" + p.id;
		link.rel = "preload";
		link.as = "image";
		link.href =
			"/projects/" +
			p.id +
			"/" +
			[
				"f01.webp",
				"13020889.webp",
				"wp-content/themes/little-rill/assets/images/garden-stage.webp",
			][i];
		document.head.append(link);
	}
	const Title = study ? "h1" : "h3";
	const loading = study ? "eager" : "lazy";
	return (
		<article
			className={"plate " + p.id}
			id={p.id}
			aria-labelledby={p.id + "-title"}
		>
			<div className="index">
				{study && (
					<div className="eyebrow">
						0{i + 1}　/　{p.type}
					</div>
				)}
				<Title id={p.id + "-title"}>
					{i === 0 ? (
						<>
							<span>F–01 </span>Frequency
						</>
					) : (
						p.name
					)}
				</Title>
			</div>
			<div className="scene">
				{i === 0 && (
					<div className="sleeves" aria-hidden="true">
						{[2, 1, 0].map((n) => (
							<img
								key={n}
								loading={loading}
								src={"/art/f/print" + n + ".webp"}
								alt=""
							/>
						))}
					</div>
				)}
				{i === 1 && (
					<div className="glints" aria-hidden="true">
						<i />
						<i />
						<Star points={16} />
						<img alt="" loading={loading} src="/art/v/15491629.webp" />
					</div>
				)}
				<div className="anchorArt" data-id={p.id} aria-hidden="false">
					<img
						className="source"
						loading={loading}
						src={"/art/" + p.art + ".webp"}
						alt={p.alt}
						onError={() => fail(true)}
						onLoad={() => fail(false)}
					/>
					{i === 2 && (
						<img
							alt=""
							loading={loading}
							className="bird"
							src="/art/l/paper-bird.webp"
						/>
					)}
				</div>
				{i === 2 && (
					<img
						loading={loading}
						className="boat"
						src="/art/l/paper-boat.webp"
						alt=""
					/>
				)}
			</div>
			<div className="story">
				<p>{study ? p.goal : p.intro}</p>
				{broken && (
					<button
						type="button"
						onClick={() => {
							const img = document.querySelector<HTMLImageElement>(
								"#" + p.id + " .source",
							);
							if (img) img.src = "/art/" + p.art + ".webp?r=" + Date.now();
						}}
					>
						Retry image
					</button>
				)}
				<div className="choices">
					<a
						onPointerEnter={warmArtwork}
						onFocus={warmArtwork}
						className="action"
						href={"#explore-" + p.id}
					>
						<Star points={12} />
						Explore website
					</a>
					<a
						href={study ? "#notes" : "/work/" + p.id}
						onClick={() => {
							if (!study)
								history.replaceState(
									{ ...history.state, caseOrigin: scrollY },
									"",
								);
						}}
					>
						{study ? "Design notes ↓" : "View case study"}
					</a>
				</div>
				{study && (
					<small className="demoNote">Demo · Use fictional details</small>
				)}
				{study && (
					<a className="caseReturn" href={"/#" + p.id}>
						← Selected work
					</a>
				)}
			</div>
		</article>
	);
}
export function Exhibition({ study }: { study?: Project }) {
	return (
		<section
			id="work"
			className={study ? "exhibit single" : "exhibit"}
			aria-label="Selected work"
		>
			{!study && (
				<div className="catalogue">
					<h2>Selected work</h2>
					<span>Use fictional details in demos</span>
				</div>
			)}
			{(study ? [study] : projects).map((p) => (
				<Plate key={p.id} p={p} study={!!study} />
			))}
			{!study && import.meta.env.VITE_BURGER === "yes" && (
				<>
					<article id="burger-theory" className="diner">
						<div>
							<div className="eyebrow">Restaurant · Interactive menu</div>
							<h3>Burger Theory</h3>
							<p>
								Turn a double smash burger, pull apart the layers and build a
								sample pickup order.
							</p>
							<a
								className="action"
								href="/projects/burger-theory/"
								onClick={() =>
									history.replaceState(
										{ ...history.state, caseOrigin: scrollY },
										"",
									)
								}
							>
								<Star points={12} />
								Explore website
							</a>
						</div>
						<figure>
							<img
								loading="lazy"
								decoding="async"
								src="/projects/burger-theory/art/double.webp"
								alt="Double Theory smash burger"
							/>
							<figcaption>
								Adapted from{" "}
								<a href="https://sketchfab.com/3d-models/back-yard-burgers-classic-burger-6e13942ff76d4129b06e097cdd060adb">
									Ehsan Abbasi’s burger
								</a>{" "}
								·{" "}
								<a href="https://creativecommons.org/licenses/by-sa/4.0/">
									CC BY-SA 4.0
								</a>
							</figcaption>
						</figure>
					</article>
					<aside className="nextStudy">
						<span className="eyebrow">In development</span>
						<p>Sonora · School of Music</p>
					</aside>
				</>
			)}
		</section>
	);
}
