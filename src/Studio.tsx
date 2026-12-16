import { useState, useEffect } from "react";
import { offers, price, care, money, terms } from "./catalog";
const prints = [
	"l/stories",
	"v/15491629",
	"f/f01",
	"v/13020889",
	"l/garden-desktop",
];
const examples = [
	"Little Rill · What do parents look for?",
	"VELLUM · Choosing the colour system",
	"F–01 · Connecting playback to the reels",
	"VELLUM · Checking the portrait crop",
	"Little Rill · Pages staff can edit",
];
export function Studio({ select }: { select: (id: string) => void }) {
	const [choice, choose] = useState("starter");
	const offer = offers[choice];
	const [phase, setPhase] = useState(0);
	useEffect(() => {
		const list = Array.from(document.querySelectorAll(".process>div"));
		function update() {
			let index = 0;
			for (const [n, el] of list.entries())
				if (el.getBoundingClientRect().top <= Math.max(120, innerHeight * 0.31))
					index = n;
			setPhase(index);
		}
		update();
		addEventListener("scroll", update);
		addEventListener("resize", update);
		return () => {
			removeEventListener("scroll", update);
			removeEventListener("resize", update);
		};
	}, []);

	return (
		<>
			<section className="paper" id="services">
				<h2>
					Services <i>& pricing</i>
				</h2>
				<p>
					Choose how much of your existing website to redesign. We keep working
					pages and links in place. Introductory fees are in USD.
				</p>
				<div className="book">
					<section className="rates" aria-label="Compare redesign options">
						{Object.entries(offers).map(([id, o], n) => (
							<button
								key={id}
								type="button"
								aria-pressed={choice === id}
								aria-controls="scope"
								onClick={() => choose(id)}
							>
								<small>0{n + 1}</small>
								<span>{o.name}</span>
								<b>{price(o)}</b>
							</button>
						))}
					</section>
					<div id="scope" aria-live="polite">
						<div key={choice}>
							<h3>{offer.name}</h3>
							<p>{offer.description}</p>
							<p>{offer.terms}</p>
						</div>
						<button
							type="button"
							className="line"
							onClick={() => {
								select(choice);
								window.dispatchEvent(new Event("choose-plan"));
								location.hash = "start";
								document.getElementById("start")?.scrollIntoView();
							}}
						>
							Plan this project
						</button>
					</div>
				</div>
				<div className="care">
					<h3>
						{care.name}
						<br />
						{money(care.price)}/month
					</h3>
					<p>{care.terms}</p>
				</div>
				<div className="terms">
					{terms.map((t, n) => (
						<p key={t}>
							<strong>
								{["Page limits", "Revisions & support", "External costs"][n]}
							</strong>
							{t}
						</p>
					))}
				</div>
			</section>
			<section id="studio">
				<h2>
					Inside <i>Ashwove</i>
				</h2>
				<p>
					We’re an independent redesign studio. We start by asking what a
					visitor needs to feel confident doing. For a parent, that might mean
					seeing a school day unfold before planning a visit. For a listener, it
					might mean hearing the product.
				</p>
				<div className="method">
					<div className="loom">
						<span aria-hidden="true">0{phase + 1} / 05</span>
						<figure className="proof">
							<div className="sequence">
								{prints.map((file, n) => (
									<img
										key={file}
										data-position={Math.sign(n - phase)}
										src={"/art/" + file + ".webp"}
										loading="lazy"
										alt=""
									/>
								))}
							</div>
							<figcaption>{examples[phase]}</figcaption>
						</figure>
						<div>
							{[
								"Discover",
								"Design",
								"Develop",
								"Test & refine",
								"Hand over",
							].map((name, n) => (
								<button
									key={name}
									type="button"
									aria-pressed={phase === n}
									onClick={() => {
										setPhase(n);
										document
											.getElementById("phase" + n)
											?.scrollIntoView({ block: "start" });
									}}
								>
									{name}
								</button>
							))}
						</div>
					</div>
					<div className="process">
						{[
							[
								"Discover",
								"We map the audience, the decisions they face and the pages, content and working systems you already have. Together we set requirements and acceptance checks.",
							],
							[
								"Design",
								"We choose a visual idea and try it against a real task. Then we design the type, images, movement, forms and smaller screens around that task.",
							],
							[
								"Develop",
								"We build around your existing setup. We check ownership, API access, security and maintenance costs before adding a dependency.",
							],
							[
								"Test & refine",
								"We try key journeys with a keyboard, on narrow screens and with motion reduced. You review the work in staging and combine feedback into the agreed rounds.",
							],
							[
								"Hand over",
								"With your approval we follow the agreed release and rollback plan, check the live journeys and hand over assets and editing instructions. Acceptance fixes and optional ongoing care are separate.",
							],
						].map(([title, text], n) => (
							<div key={title} id={"phase" + n} data-current={phase === n}>
								<h3>
									<sup>0{n + 1}</sup>
									{title}
								</h3>
								<p>{text}</p>
								<figure className="example">
									<img
										loading="lazy"
										src={"/art/" + prints[n] + ".webp"}
										alt=""
									/>
									<figcaption>{examples[n]}</figcaption>
								</figure>
							</div>
						))}
					</div>
				</div>
				<div className="technology">
					<h3>What can we keep?</h3>
					<div>
						<p>
							<strong>Mostly fixed information</strong>HTML, CSS and JavaScript
							keep a small site lean. Changes usually need a developer.
						</p>
						<p>
							<strong>Frequent staff updates</strong>WordPress lets your team
							edit pages, as in Little Rill. It needs ongoing updates and
							backups.
						</p>
						<p>
							<strong>Connected choices</strong>React keeps selections and
							totals in sync in this planner and in VELLUM. Live bookings still
							need an authorised provider.
						</p>
					</div>
				</div>
			</section>
		</>
	);
}
