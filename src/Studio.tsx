import { offers, price, care, money, terms } from "./catalog";
export function Studio({ select }: { select: (id: string) => void }) {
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
					{terms.map((t) => (
						<p key={t}>{t}</p>
					))}
				</div>
			</section>
			<section id="studio">
				<h2>
					Inside <i>Ashwove</i>
				</h2>
				<p>
					We’re an independent, founder-led website studio in India. We start by
					asking what a visitor needs to feel confident doing. For a parent,
					that might mean seeing a school day unfold before planning a visit.
					For a listener, it might mean hearing the product.
				</p>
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
							"We check your existing setup first. HTML, CSS and JavaScript suit a compact informational site. WordPress lets staff edit frequent updates. React can keep a complex plan in sync as people change their choices. We review API access, security, maintenance and cost before choosing.",
						],
						[
							"Test & refine",
							"We try key journeys with a keyboard, on narrow screens and with motion reduced. You review the work in staging and combine feedback into the agreed rounds.",
						],
						[
							"Hand over",
							"With your approval we follow the agreed release and rollback plan, check the live journeys and hand over assets and editing instructions. Acceptance fixes and optional ongoing care are separate.",
						],
					].map(([title, text]) => (
						<div key={title}>
							<h3>{title}</h3>
							<p>{text}</p>
						</div>
					))}
				</div>
			</section>
		</>
	);
}
