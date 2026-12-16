import { useState, useRef, useEffect } from "react";
import { roots, Star } from "./Garden";
import { care, calculate, offers, price, terms } from "../catalog";
const phases = [
	[
		"Listen",
		"We walk through your current website together. Which pages bring enquiries? Which links, forms and tools do people rely on? We map what has to survive.",
	],
	[
		"Design",
		"We rebuild a key page around a visitor’s decision. You see the proposed typography, imagery and movement on a phone and a larger screen before the design spreads.",
	],
	[
		"Build",
		"We develop the agreed pages on a staging site. Your current site stays available. We check navigation, content editing and connections to existing tools.",
	],
	[
		"Release",
		"We test forms, old addresses, keyboard access and performance. After approval we coordinate the release, check the live pages and show you how to make updates.",
	],
];
const steps = ["Existing site", "Improvements", "Scope & contact", "Review"];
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
	const [phase, turn] = useState(0),
		[id, choose] = useState(""),
		[support, toggle] = useState(false);
	const [extras, pick] = useState<number[]>([]),
		[data, update] = useState<Partial<Record<Field, string>>>({}),
		[step, move] = useState(0),
		[editing, edit] = useState(false),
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
		[...fields("url"), "Preserve — " + keep],
		[...fields("goal"), ...extras.map((n) => options[n]), ...fields("notes")],
		[
			scopes[ids.indexOf(id)] + (offer ? " · " + offer.name : ""),
			...(tools ? fields("tools") : []),
			...fields("budget", "time", "name", "email"),
		],
	];
	const review = cost.review || !!(tools && data.tools?.trim());
	const detail = [
		fee + " · USD",
		offer?.terms || "We’ll need to agree on the scope before estimating.",
		...(cost.quote.length
			? ["Quoted separately — " + cost.quote.join(", ")]
			: []),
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
				edit(false);
				say("");
				document
					.getElementById("start")
					?.scrollIntoView({ behavior: "instant" });
			}
		};
		addEventListener("popstate", back);
		return () => removeEventListener("popstate", back);
	}, []);
	function go(n: number, editing = false) {
		if (n !== step) {
			history.replaceState({ ...history.state, stage: step }, "", "#start");
			history.pushState({ ...history.state, stage: n }, "", "#start");
		}
		move(n);
		edit(editing);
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
	return (
		<>
			<section id="studio" className="spread studio">
				<div>
					<div className="eyebrow">The studio　 /　 How we work</div>
					<h2>
						A redesign <br />
						with roots.
					</h2>
					<p>
						A familiar address, a useful booking tool, a voice your customers
						recognise. We design around the parts of your site that already earn
						trust.
					</p>
				</div>
				<div className="process">
					<img src="/night/sun.webp" alt="" />
					<div className="phases">
						{phases.map(([name], i) => (
							<button
								type="button"
								key={name}
								onClick={() => turn(i)}
								aria-pressed={phase === i}
							>
								<Star points={7 + i * 4} />
								{name}
							</button>
						))}
					</div>
					<div aria-live="polite">
						<span className="eyebrow">0{phase + 1} / 04</span>
						<p>{phases[phase][1]}</p>
					</div>
					<a href="#fees">Compare services ↓</a>
				</div>
			</section>
			<section id="fees" className="spread fees">
				<div>
					<div className="eyebrow">Services & pricing　 /　 USD</div>
					<h2>
						Room to <br />
						grow.
					</h2>
					<div className="offers">
						{Object.entries(offers).map(([key, o]) => (
							<button
								key={key}
								type="button"
								aria-pressed={id === key}
								onClick={() => {
									choose(key);
									if (innerWidth <= 740)
										requestAnimationFrame(() =>
											document
												.querySelector<HTMLElement>(".scope")
												?.scrollIntoView({ block: "nearest" }),
										);
								}}
							>
								<Star points={7 + ids.indexOf(key) * 2} />
								{o.name}
								<span>{price(o)}</span>
							</button>
						))}
					</div>
				</div>
				<div className="scope">
					<img
						src="/night/moon.webp"
						style={{ transform: "rotate(" + ids.indexOf(id) * 24 + "deg)" }}
						alt=""
					/>
					<div aria-live="polite">
						<div className="eyebrow">
							{offer?.name || "Choosing your scope"}
						</div>
						<h3>{offer ? price(offer) : "Not sure?"}</h3>
						<p>
							{offer?.description ||
								"Start with the pages your visitors use most. Choose a service to see what it covers, or bring us your site and we’ll help you decide."}
						</p>
						<p>{offer?.terms}</p>
					</div>
					{check}
					<details open={support}>
						<summary>What Care covers</summary>
						<p>{care.terms}</p>
					</details>
					<details>
						<summary>Pages, revisions & delivery</summary>
						{terms.map((t) => (
							<p key={t}>{t}</p>
						))}
					</details>
					<a href="#start">Plan your redesign ↘</a>
				</div>
			</section>
			<section id="start" className="spread plan">
				<div className="intro">
					<div className="eyebrow">Start a project　 /　 0{step + 1} of 04</div>
					<h2 ref={title} tabIndex={-1}>
						{
							[
								"Your website",
								"What could work better?",
								"A few details",
								"Your brief",
							][step]
						}
					</h2>
					<div className="growth" aria-hidden="true">
						{steps
							.map((s, i) => <Star key={s} points={6 + i * 4} />)
							.slice(0, step + 1)}
					</div>
					<p>
						{
							[
								"Only the website address is required. Your discovery choices are here to edit.",
								"Choose any that apply. It’s fine to leave these open.",
								"Choose a scope or leave it open. Contact details are optional.",
								"Check the details and save a copy. Share it with the studio through your existing conversation.",
							][step]
						}
					</p>
					<small>
						This draft stays on this page. Nothing is sent. Reloading clears
						your form.
					</small>
					<img src="/night/sun.webp" alt="" />
				</div>
				<form
					onSubmit={(e) => {
						e.preventDefault();
						if (step < 3) go(editing ? 3 : step + 1);
					}}
				>
					{step === 0 && (
						<>
							{input("url", "example.com")}
							<p>Keep from my current site</p>
							<div className="choices">
								{roots.map(([name], i) => (
									<button
										key={name}
										type="button"
										className="option"
										aria-pressed={kept.includes(i)}
										onClick={() =>
											set(
												kept.includes(i)
													? kept.filter((n) => i !== n)
													: [...kept, i],
											)
										}
									>
										{kept.includes(i) ? "✓" : "＋"} {name}
									</button>
								))}
							</div>
						</>
					)}
					{step === 1 && (
						<>
							{input("goal", "For example, book a first appointment")}
							<div className="choices">
								{options.map((name, i) => (
									<button
										type="button"
										className="option"
										key={name}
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
							{input("notes")}
						</>
					)}
					{step === 2 && (
						<>
							{scope()}
							{tools && input("tools", "Provider name, if known")}
							{check}
							{support && <p>{care.terms}</p>}
							<div className="pair">
								{input("budget", "", [
									"Under $500",
									"$500–999",
									"$1,000–1,499",
									"$1,500+",
								])}
								{input("time", "", [
									"Within a month",
									"1–3 months",
									"Flexible",
								])}
								{input("name")}
								{input("email")}
							</div>
							<p aria-live="polite">
								{fee} · USD{review ? " · Subject to quote" : ""}
							</p>
						</>
					)}
					{step === 3 && (
						<>
							{groups.map((group, i) => (
								<div key={steps[i]}>
									<button
										className="edit"
										type="button"
										onClick={() => go(i, true)}
									>
										Edit {steps[i].toLowerCase()} ↗
									</button>
									<p>{group.join(" · ") || "Open for discussion"}</p>
								</div>
							))}
							<div className="estimate">
								{detail.map((t) => (
									<p key={t}>{t}</p>
								))}
							</div>
							<p>Online delivery is unavailable in this preview.</p>
							<a
								download="Ashwove-brief.txt"
								href={
									"data:text/plain;charset=utf-8," + encodeURIComponent(text)
								}
								onClick={() => say("Download requested. Check your downloads.")}
							>
								Download brief ↓
							</a>
							　
							<button
								type="button"
								onClick={async () => {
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
							<p role="status">{message}</p>
						</>
					)}
					<div className="advance">
						{step > 0 && (
							<button type="button" onClick={() => go(step - 1, editing)}>
								← Back
							</button>
						)}
						{step < 3 && (
							<button className="forward" type="submit">
								{editing
									? "Update review"
									: step === 2
										? "Review brief"
										: "Continue"}{" "}
								<Star points={12} />
							</button>
						)}
					</div>
				</form>
			</section>
		</>
	);
}
