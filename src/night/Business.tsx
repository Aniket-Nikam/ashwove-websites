import { Studio } from "./Cultivation";
import { useState, useRef, useEffect } from "react";
import { roots, Star } from "./Garden";
import { care, calculate, offers, price, terms } from "../catalog";
const steps = ["Your site", "Requirements", "Timing & contact", "Review"];
const labels = {
	url: "Website address",
	goal: "What should visitors find easier?",
	tools: "Existing booking or customer tools",
	notes: "Other needs or visual preferences",
	budget: "Budget (USD)",
	time: "Preferred timing",
	name: "Your name",
	email: "Contact email",
};
type Field = keyof typeof labels;
type Props = { kept: number[]; set: (n: number[]) => void };
const scopes = [
	"Not sure yet",
	"One homepage",
	"Up to 4 pages",
	"Up to 8 pages",
	"Up to 12 pages",
	"One specific change",
];
const ids = ["", "home", "starter", "pro", "advanced", "repair"];
const options = [
	"Receive enquiries",
	"Link to booking",
	"Edit content myself",
	"Add interactions",
	"Connect a booking system",
	"More pages",
	"Move content or add languages",
	"Connect another business tool",
	"Sell online",
	"Something else",
];
export function Business({ kept, set }: Props) {
	const [id, choose] = useState(""),
		[support, toggle] = useState(false);
	const [extras, pick] = useState<number[]>([]),
		[data, update] = useState<Partial<Record<Field, string>>>({}),
		[step, move] = useState(0),
		[message, say] = useState("");
	const title = useRef<HTMLHeadingElement>(null);
	const offer = offers[id],
		cost = calculate(id || "repair", extras, support, !!data.notes?.trim());
	const keep = kept.map((i) => roots[i][0]).join(", ") || "Assess together";
	const tools =
		extras.some((i) => [1, 4, 7].includes(i)) ||
		id === "pro" ||
		id === "advanced";
	const fee =
		(id ? cost.once : "Scope to confirm") +
		(support ? " + " + cost.monthly : "");
	const scope = () => (
		<label>
			How much needs work?
			<select value={id} onChange={(e) => choose(e.target.value)}>
				{ids.map((v, i) => (
					<option key={v} value={v}>
						{scopes[i]}
						{v ? " · " + price(offers[v]) : ""}
					</option>
				))}
			</select>
		</label>
	);
	const check = (
		<button
			className="option"
			type="button"
			aria-pressed={support}
			onClick={() => toggle(!support)}
		>
			{support ? "✓" : "＋"} Optional Care · $59/month
		</button>
	);
	const fields = (...keys: Field[]) =>
		keys
			.filter((k) => data[k]?.trim())
			.map((k) => labels[k] + " — " + data[k]?.trim());
	const groups = [
		[...fields("url", "goal"), "Preserve — " + keep],
		[...extras.map((n) => options[n]), ...fields("notes")],
		[
			scopes[ids.indexOf(id)] + (offer ? " · " + offer.name : ""),
			...(tools ? fields("tools") : []),
			...fields("budget", "time", "name", "email"),
		],
	];
	const review = cost.review || !!(tools && data.tools?.trim());
	const separate = [
		...cost.quote,
		...(data.notes?.trim() ? ["Additional requests"] : []),
		...(tools && data.tools?.trim() ? ["Provider compatibility review"] : []),
	];
	const detail = [
		fee + " · USD",
		offer?.terms || "We’ll need to agree on the scope before estimating.",
		...(separate.length ? ["Quoted separately — " + separate.join(", ")] : []),
		...(support ? [care.terms] : []),
		review
			? "Written quote required. Unpriced work is excluded."
			: "Subject to written agreement.",
	];
	const text = [
		"Ashwove · Website redesign brief",
		...groups.flatMap((g, i) => [steps[i], ...g]),
		...detail,
		...terms,
		"Local draft only. No enquiry sent.",
	].join("\n\n");
	useEffect(() => {
		const back = () => {
			if (
				location.hash === "#start" &&
				Number.isInteger(history.state?.stage)
			) {
				move(history.state.stage);

				say("");
				document
					.getElementById("start")
					?.scrollIntoView({ behavior: "instant" });
			}
		};
		addEventListener("popstate", back);
		return () => removeEventListener("popstate", back);
	}, []);
	function go(n: number) {
		if (n !== step) {
			history.replaceState({ ...history.state, stage: step }, "", "#start");
			history.pushState({ ...history.state, stage: n }, "", "#start");
		}
		move(n);

		say("");
		requestAnimationFrame(() => {
			document.getElementById("start")?.scrollIntoView({ behavior: "instant" });
			title.current?.focus({ preventScroll: true });
		});
	}
	function input(k: Field, placeholder = "", choices?: string[]) {
		const common = {
			id: "brief-" + k,
			value: data[k] || "",
			onChange: (e: { target: { value: string } }) =>
				update({ ...data, [k]: e.target.value }),
		};
		return (
			<label htmlFor={"brief-" + k}>
				{labels[k]}
				{k === "url" ? " *" : ""}
				{choices ? (
					<select {...common}>
						{["Not sure yet", ...choices].map((s) => (
							<option key={s}>{s}</option>
						))}
					</select>
				) : (
					<input
						{...common}
						type={k === "email" ? "email" : "text"}
						autoComplete={
							k === "email" || k === "name" || k === "url" ? k : "off"
						}
						inputMode={k === "url" ? "url" : undefined}
						required={k === "url"}
						pattern={
							k === "url"
								? "(https?://)?[a-zA-Z0-9.\\-]+[.][a-zA-Z]{2,}(/[^\\s]*)?"
								: undefined
						}
						title={
							k === "url"
								? "Use your website address, for example example.com"
								: undefined
						}
						placeholder={placeholder}
						maxLength={420}
					/>
				)}
			</label>
		);
	}

	const sizes = [
		"One homepage",
		"Up to 4 pages",
		"Up to 8 pages",
		"Up to 12 pages",
		"One workflow",
	];
	const highlights = [
		"New layout and design for your existing homepage",
		"Responsive pages, enquiry form and booking links",
		"Editable content, custom interactions and supported booking",
		"Advanced interactions, integration review and release testing",
		"A specific change to an existing visitor journey",
	];
	const preserve = (
		<div className="choices">
			{roots.map(([name], i) => (
				<button
					key={name}
					className="option"
					type="button"
					aria-pressed={kept.includes(i)}
					onClick={() =>
						set(kept.includes(i) ? kept.filter((n) => i !== n) : [...kept, i])
					}
				>
					{kept.includes(i) ? "✓" : "＋"} {name}
				</button>
			))}
		</div>
	);
	const needs = (
		<div className="choices functions">
			{options.map((name, i) => (
				<button
					key={name}
					type="button"
					className="option"
					aria-pressed={extras.includes(i)}
					onClick={() =>
						pick(
							extras.includes(i)
								? extras.filter((n) => i !== n)
								: [...extras, i],
						)
					}
				>
					{extras.includes(i) ? "✓" : "＋"} {name}
				</button>
			))}
		</div>
	);
	const personal = (
		<div className="pair">
			{input("budget", "", [
				"Under $500",
				"$500–999",
				"$1,000–1,499",
				"$1,500+",
			])}
			{input("time", "", ["Within a month", "1–3 months", "Flexible"])}
			{input("name")}
			{input("email")}
		</div>
	);
	const extra = (
		<>
			{tools && input("tools", "Provider name, if known")}
			{input("notes", "Other features or creative preferences")}
		</>
	);
	const supportInfo = (
		<details>
			<summary>What Care covers</summary>
			<p>{care.terms}</p>
		</details>
	);
	const totals = (
		<dl className="estimate" aria-live="polite">
			<div>
				<dt>One-time fee</dt>
				<dd>{id ? cost.once : "To confirm"}</dd>
			</div>
			<div>
				<dt>Monthly Care</dt>
				<dd>{support ? cost.monthly : "None"}</dd>
			</div>
			<div>
				<dt>Quoted separately</dt>
				<dd>{separate.join(", ") || "No extras selected"}</dd>
			</div>
		</dl>
	);
	function validReview() {
		const invalid = document.querySelector<HTMLInputElement>(
			"#start input:invalid",
		);
		if (!invalid) return true;
		const group = invalid.closest("details");
		if (group) group.open = true;
		invalid.scrollIntoView({ block: "center", behavior: "instant" });
		invalid.reportValidity();
		return false;
	}
	const headings = [
		"What stays?",
		"What should change?",
		"When would you like it?",
		"Your redesign brief",
	];
	return (
		<>
			<Studio />
			<section id="fees" className="compare">
				<div className="eyebrow">Services & pricing　 /　 USD</div>
				<h2>How much needs work?</h2>
				<p>Select a service to see its scope and use it in your brief.</p>
				<div className="offers">
					{Object.entries(offers).map(([key, o], i) => (
						<button
							key={key}
							type="button"
							aria-pressed={key === id}
							onClick={() => choose(key === id ? "" : key)}
						>
							<Star points={6 + i * 3} />
							<strong>{o.name}</strong>
							<small>{sizes[i]}</small>
							<em>{highlights[i]}</em>
							<span>{price(o)}</span>
						</button>
					))}
				</div>
				<div className="decisions">
					<div className="scope" aria-live="polite">
						{offer ? (
							<>
								<h3>{offer.name}</h3>
								<p>{offer.terms}</p>
							</>
						) : (
							<>
								<h3>Unsure about scope?</h3>
								<p>
									Start with your existing site. We can identify which pages
									need attention together.
								</p>
							</>
						)}
						<details>
							<summary>Pages, revisions & delivery</summary>
							{terms.map((t) => (
								<p key={t}>{t}</p>
							))}
						</details>
					</div>
					<div>
						{check}
						{supportInfo}
						<a href="#start">
							Plan your redesign <Star points={14} /> ↓
						</a>
					</div>
				</div>
			</section>
			<section id="start" className="briefing">
				<div className="eyebrow">Start a project　 /　 0{step + 1} of 04</div>
				<h2 tabIndex={-1} ref={title}>
					{headings[step]}
				</h2>
				<ol className="buds">
					{steps.map((name, i) => (
						<li
							key={name}
							aria-current={step === i ? "step" : undefined}
							data-grown={i <= step}
						>
							<Star points={6 + 4 * i} />
							{name}
						</li>
					))}
				</ol>
				<form
					onSubmit={(e) => {
						e.preventDefault();
						if (step < 3) go(step + 1);
					}}
				>
					{step === 0 && (
						<>
							<div className="pair">
								{input("url", "example.com")}
								{input("goal", "For example, booking a visit")}
							</div>
							<div className="carry">
								<span>
									From Discovery　<em>{keep}</em>
								</span>
								<details>
									<summary>Change what stays</summary>
									{preserve}
								</details>
							</div>
							<small>
								Only your current website address is required. This draft stays
								in this tab. Nothing is sent to the studio. Downloads and
								clipboard copies stay on your device. Avoid passwords and
								sensitive information.
							</small>
						</>
					)}
					{step === 1 && (
						<>
							<div className="requirements">
								<div>
									{scope()}
									{offer && (
										<details>
											<summary>{offer.name} scope</summary>
											<p>{offer.terms}</p>
										</details>
									)}
									{check}
									{supportInfo}
								</div>
								<div>
									<p>What do visitors or staff need to do?</p>
									{needs}
								</div>
							</div>
							<details className="extra">
								<summary>Existing tools & other needs</summary>
								{extra}
							</details>
						</>
					)}
					{step === 2 && (
						<>
							{personal}
							<small>
								Contact details are optional. Your preferred timing helps us
								discuss a schedule. Dates depend on scope and availability.
							</small>
						</>
					)}
					{step === 3 && (
						<div className="summary">
							<div className="editors">
								<details>
									<summary>
										Current website <span>{data.url}</span>
									</summary>
									{input("url")}
									{input("goal")}
									{preserve}
								</details>
								<p>{[data.goal, "Keep " + keep].filter(Boolean).join(" · ")}</p>
								<details>
									<summary>
										Requirements{" "}
										<span>
											{extras.length
												? extras.length + " selected"
												: "To discuss"}
										</span>
									</summary>
									{needs}
									{extra}
								</details>
								<p>
									{[
										...extras.map((n) => options[n]),
										tools && data.tools,
										data.notes,
									]
										.filter(Boolean)
										.join(" · ") || "Open for discussion"}
								</p>
								<details>
									<summary>
										Timing & contact <span>{data.time || "Flexible"}</span>
									</summary>
									{personal}
								</details>
								<p>
									{[data.name, data.email, data.budget]
										.filter(Boolean)
										.join(" · ") || "Details optional"}
								</p>
							</div>
							<div>
								{scope()}
								{check}
								{totals}
								<small>
									USD ·{" "}
									{review
										? "Written quote needed. Unpriced work is excluded."
										: "Subject to written scope."}
								</small>
								<details>
									<summary>Scope & terms</summary>
									<p>{offer?.terms}</p>
									{support && <p>{care.terms}</p>}
									{terms.map((t) => (
										<p key={t}>{t}</p>
									))}
								</details>
							</div>
							<p className="delivery">
								Online delivery is unavailable. Save the brief and share it
								through your existing conversation with the studio.
							</p>
							<span role="status">{message}</span>
						</div>
					)}
					<div className="advance">
						{step > 0 && (
							<button type="button" onClick={() => go(step - 1)}>
								← Back
							</button>
						)}
						{step < 3 ? (
							<button className="forward" type="submit">
								{step === 2 ? "Review brief" : "Continue"} <Star points={12} />
							</button>
						) : (
							<>
								<button
									type="button"
									onClick={async () => {
										if (!validReview()) return;
										try {
											await navigator.clipboard.writeText(text);
											say("Brief copied.");
										} catch {
											say("Clipboard unavailable. Download the brief instead.");
										}
									}}
								>
									Copy text
								</button>
								<a
									className="forward"
									download="Ashwove-brief.txt"
									href={
										"data:text/plain;charset=utf-8," + encodeURIComponent(text)
									}
									onClick={(e) => {
										if (!validReview()) {
											e.preventDefault();
											return;
										}
										say("Download requested. Check your downloads.");
									}}
								>
									Download brief ↓
								</a>
							</>
						)}
					</div>
				</form>
			</section>
		</>
	);
}
