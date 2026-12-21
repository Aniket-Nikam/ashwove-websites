import { Studio } from "./Cultivation";
import { useState, useRef, useEffect } from "react";
import { roots, Star } from "./Garden";
import { care, calculate, offers, price, terms } from "../catalog";
const steps = ["Your site", "Requirements", "Timing & contact", "Review"];
const labels = {
	business: "Business name",
	country: "Country",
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
		[busy, setBusy] = useState(false),
		[result, setResult] = useState({ key: "", receipt: "", error: "" });
	const pending = useRef(false),
		attempt = useRef({ key: "", requestId: "" }),
		trap = useRef<HTMLInputElement>(null);
	const key = JSON.stringify({ data, id, extras, support, kept });
	const receipt = result.key === key ? result.receipt : "";
	const error = result.key === key ? result.error : "";
	const status = useRef<HTMLParagraphElement>(null);
	useEffect(() => {
		if (!busy && (receipt || error))
			status.current?.scrollIntoView({ block: "nearest", behavior: "instant" });
	}, [busy, receipt, error]);
	async function send() {
		if (pending.current || receipt || !validReview()) return;
		pending.current = true;
		setBusy(true);
		try {
			if (attempt.current.key !== key)
				attempt.current = { key, requestId: crypto.randomUUID() };
			const response = await fetch(
				import.meta.env.VITE_SITE_ORIGIN ? "/api/enquiry" : "/",
				{
					method: "POST",
					headers: { "Content-Type": "application/json" },
					credentials: "same-origin",
					redirect: "error",
					signal: AbortSignal.timeout(12000),
					body: JSON.stringify({
						data,
						id,
						extras,
						support,
						kept,
						requestId: attempt.current.requestId,
						website2: trap.current?.value || "",
					}),
				},
			);
			if (response.status === 202) {
				setResult({
					key,
					receipt: "",
					error:
						"We couldn’t verify delivery. Your details are still here. Retry checks for confirmation without sending a second copy. You can also email us directly.",
				});
				return;
			}
			if (response.status === 422 || response.status === 429) {
				setResult({
					key,
					receipt: "",
					error:
						response.status === 429
							? "Too many attempts. Please retry in ten minutes."
							: "Check your website, email and required fields, then retry.",
				});
				return;
			}
			if (response.status !== 201) throw Error();
			const reply = await response.json();
			if (
				reply.accepted !== true ||
				typeof reply.receipt !== "string" ||
				!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(
					reply.receipt,
				)
			)
				throw Error();
			setResult({ key, receipt: reply.receipt, error: "" });
		} catch {
			setResult({
				key,
				receipt: "",
				error:
					"We couldn’t confirm receipt. Your details are still here. Retry or email us directly.",
			});
		} finally {
			pending.current = false;
			setBusy(false);
		}
	}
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
			...fields("business", "country", "budget", "time", "name", "email"),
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
		"This copy does not confirm delivery.",
	].join("\n\n");
	useEffect(() => {
		const back = () => {
			if (
				location.hash === "#start" &&
				Number.isInteger(history.state?.stage)
			) {
				move(history.state.stage);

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

		requestAnimationFrame(() => {
			document.getElementById("start")?.scrollIntoView({ behavior: "instant" });
			title.current?.focus({ preventScroll: true });
		});
	}
	function input(k: Field, placeholder = "", choices?: string[]) {
		const required = ["url", "goal", "business", "country", "email"].includes(
			k,
		);
		const common = {
			id: "brief-" + k,
			value: data[k] || "",
			onChange: (e: { target: { value: string } }) =>
				update({ ...data, [k]: e.target.value }),
		};
		return (
			<label htmlFor={"brief-" + k}>
				{labels[k]}
				{required ? " *" : ""}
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
						required={required}
						pattern={
							k === "url"
								? "(https?://)?[a-zA-Z0-9.\\-]+[.][a-zA-Z]{2,}(/[^\\s]*)?"
								: k === "email"
									? "[^\\s@]+@[^\\s@]+[.][a-zA-Z]{2,}"
									: required
										? ".*\\S.*"
										: undefined
						}
						title={
							k === "url"
								? "Use your website address, for example example.com"
								: undefined
						}
						placeholder={placeholder}
						maxLength={k === "email" ? 254 : 420}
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
			{input("business")}
			{input("country")}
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
		"How can we reach you?",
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
								<h3 key={id}>{offer.name}</h3>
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
							Plan your redesign <Star points={14} />
						</a>
					</div>
				</div>
			</section>
			<section id="start" className="briefing">
				<div className="eyebrow">Contact us　 /　 0{step + 1} of 04</div>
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
					key={step}
					noValidate={step === 3}
					onSubmit={(e) => {
						e.preventDefault();
						if (step < 3) go(step + 1);
						else void send();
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
									What stays　<em>{keep}</em>
								</span>
								<details>
									<summary>Choose what to keep</summary>
									{preserve}
								</details>
							</div>
							<small>
								* Required. We’ll only receive your details when you send the
								enquiry. Leave out passwords and customer records.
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
								* Required so we can assess your project and reply. Timing,
								budget and your name are optional.
							</small>
						</>
					)}
					{step === 3 && (
						<div className="summary" inert={busy}>
							<label hidden>
								Leave empty
								<input ref={trap} tabIndex={-1} autoComplete="off" />
							</label>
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
									{[
										data.business,
										data.country,
										data.name,
										data.email,
										data.budget,
									]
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
								Ashwove uses your details to assess the project and reply.{" "}
								{import.meta.env.VITE_SITE_ORIGIN &&
									import.meta.env.VITE_PUBLIC_LAUNCH !== "yes" &&
									"Private preview. Use fictional details only. "}
								{import.meta.env.VITE_VERCEL_SITE === "yes"
									? "Vercel processes your brief for delivery to our Gmail inbox. We use temporary identifiers in Upstash to limit spam and duplicate enquiries. Contact ashwovestudio@gmail.com for access or deletion. "
									: import.meta.env.VITE_NETLIFY_FORMS === "yes"
										? "Netlify stores the brief and screens submissions for spam with Akismet. Netlify sends verified submissions to our Gmail inbox. We remove initial enquiries within 30 days unless needed for active projects or legal obligations. For access or deletion, contact ashwovestudio@gmail.com. "
										: import.meta.env.VITE_SITE_ORIGIN
											? "Cloudflare stores the brief for 30 days and processes network details to limit spam. A separate copy goes to Google Mail. Ask us to access or delete your details at ashwovestudio@gmail.com. "
											: "Local test only. Use fictional details. Records expire after 30 days. "}
								<a
									download="Ashwove-brief.txt"
									href={
										"data:text/plain;charset=utf-8," + encodeURIComponent(text)
									}
								>
									Save a copy
								</a>
							</p>
						</div>
					)}
					<div className="advance">
						{step > 0 && (
							<button
								type="button"
								disabled={busy}
								onClick={() => go(step - 1)}
							>
								Back
							</button>
						)}
						{step < 3 ? (
							<button className="forward" type="submit">
								{step === 2 ? "Review brief" : "Continue"} <Star points={12} />
							</button>
						) : (
							<button
								type="submit"
								className="forward"
								disabled={busy || !!receipt}
							>
								{busy
									? "Sending…"
									: receipt
										? "Enquiry received"
										: error
											? "Retry enquiry"
											: "Send enquiry"}{" "}
								<Star points={12} />
							</button>
						)}
					</div>
					{step === 3 && (
						<p ref={status} className="receipt" role="status">
							{busy
								? "Sending your enquiry…"
								: receipt
									? "Received by Ashwove. Reference " + receipt
									: error}
							{!busy && error && (
								<span className="emailFallback">
									<a href="mailto:ashwovestudio@gmail.com?subject=Website%20redesign%20enquiry">
										ashwovestudio@gmail.com
									</a>
									<br />
									<a
										download="Ashwove-brief.txt"
										href={
											"data:text/plain;charset=utf-8," +
											encodeURIComponent(text)
										}
									>
										Save your brief
									</a>{" "}
									to attach to your email.
								</span>
							)}
						</p>
					)}
				</form>
			</section>
		</>
	);
}
