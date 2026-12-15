import { useState, useEffect } from "react";
import { offers, price, care, money, terms } from "./catalog";
export function Studio({ select }: { select: (id: string) => void }) {
	const [phase, setPhase] = useState(0);
	useEffect(() => {
		const list = Array.from(document.querySelectorAll(".process>div"));
		function update() {
			let index = 0;
			for (const [n, el] of list.entries())
				if (el.getBoundingClientRect().top <= innerHeight * 0.52) index = n;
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
					Introductory fees in USD. Compare one-time redesigns below or bring us
					a new build or a repair. Only the items named in your agreement are
					included.
				</p>
				{Object.entries(offers).map(([id, o]) => (
					<details key={id}>
						<summary>
							<strong>{o.name}</strong>
							<span>{o.description}</span>
							<b>{price(o)}</b>
						</summary>
						<div className="inside">
							<p>{o.terms}</p>
							<button
								type="button"
								className="line"
								onClick={() => {
									select(id);
									window.dispatchEvent(new Event("choose-plan"));
									location.hash = "start";
									document.getElementById("start")?.scrollIntoView();
								}}
							>
								Plan this project ↘
							</button>
						</div>
					</details>
				))}
				<details>
					<summary>
						<strong>{care.name}</strong>
						<span>Ongoing checks and minor edits for one website.</span>
						<b>{money(care.price)}/month</b>
					</summary>
					<div className="inside">
						<p>{care.terms}</p>
					</div>
				</details>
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
					We’re an independent, founder-led website studio. We start by asking
					what a visitor needs to feel confident doing. For a parent, that might
					mean seeing a school day unfold before planning a visit. For a
					listener, it might mean hearing the product.
				</p>
				<div className="method">
					<div className="loom">
						<span aria-hidden="true">0{phase + 1} / 05</span>
						<svg viewBox="0 0 420 250" aria-hidden="true">
							{Array.from({ length: 56 }, (_, i) => {
								const u = i / 55,
									y = 25 + u * 200;
								const stages = [
									[
										34 + 110 * Math.abs(Math.sin(i * 0.65)),
										100 * Math.sin(i * 0.8),
										y,
										150 + 50 * Math.cos(i),
									],
									[y, y * 1.6, 60, 220 - y * 0.8],
									[y, y, 248 - y, 248 - y],
									[y, 40 + (i % 8) * 23, 215 - (i % 8) * 23, 248 - y],
									[y, 30 + u * 20, 222 - u * 20, 125 + Math.sin(i * 0.6) * 5],
								];
								const [a, b, c, d] = stages[phase];
								return (
									<path
										key={String(y)}
										d={["M10", a, "C170", b, 250, c, 410, d].join(" ")}
										fill="none"
										stroke="currentColor"
										strokeOpacity={i % 8 === 0 ? 1 : 0.52}
									/>
								);
							})}
						</svg>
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
											?.scrollIntoView({ block: "center" });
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
								<h3>{title}</h3>
								<p>{text}</p>
							</div>
						))}
					</div>
				</div>
				<div className="technology">
					<h3>What should your site run on?</h3>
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
