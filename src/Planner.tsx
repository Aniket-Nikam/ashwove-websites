import { useState, useRef, useLayoutEffect, useEffect } from "react";
import {
	calculate,
	offers,
	features,
	care,
	money,
	kinds,
	type Kind,
} from "./catalog";

const packageIds = ["home", "starter", "pro", "advanced"];
const sizeLabels = ["Homepage", "Up to 4", "Up to 8", "Up to 12"];
const outcomes = [
	"Send an enquiry",
	"Follow a booking link",
	"Edit pages",
	"Use interactive features",
	"Book through your existing provider",
	"Extra pages",
	"Move content or add languages",
	"Connect customer records or other tools",
	"Buy online",
	"Something else",
];
const steps = ["Project", "Scope", "Details", "Review"];
const labels = {
	business: "Business or organisation",
	type: "What does your business do?",
	url: "Current website address",
	goal: "What should be easier for visitors?",
	visual: "Colours, references or creative preferences",
	integrations: "Which booking or customer tools do you already use?",
	budget: "Budget range in USD",
	time: "Preferred timeframe",
	name: "Contact name",
	email: "Contact email",
	notes: "Additional requirements",
};
type Field = keyof typeof labels;
export function Planner({
	id,
	select,
}: {
	id: string;
	select: (v: string) => void;
}) {
	const [step, go] = useState(0),
		[data, set] = useState<Partial<Record<Field, string>>>({}),
		[extras, pick] = useState<number[]>([]),
		[support, toggle] = useState(false),
		[look, choose] = useState("Recommend a direction"),
		[cms, edit] = useState("Advise me");
	const lastRedesign = useRef("starter");
	const [editing, editGroup] = useState(false);
	const title = useRef<HTMLHeadingElement>(null);
	useEffect(() => {
		if (offers[id].kind === "Redesign") lastRedesign.current = id;
	}, [id]);
	const offer = offers[id],
		tools =
			extras.some((n) => [1, 4, 7].includes(n)) || offer.includes.includes(4),
		request = [
			...extras,
			...(cms === "Our team will update the site" ? [2] : []),
		];
	const cost = calculate(
		id,
		request,
		support,
		!!data.notes?.trim() || !!(tools && data.integrations?.trim()),
	);
	const included = offer.includes.map((n) => outcomes[n]);
	const total =
		cost.once + (offer.price ? " one-time" : "") + " · " + cost.monthly;
	const fields = (keys: Field[]) =>
		keys
			.filter((k) => data[k]?.trim() && (k !== "integrations" || tools))
			.map((k) => labels[k] + " — " + data[k]?.trim());
	const groups = [
		[offer.kind, ...fields(["business", "type", "url", "goal"])],
		[
			offer.name + " — " + offer.description,
			"Creative direction — " + look,
			"Editing — " + cms,
			...fields(["visual", "integrations"]),
			...(included.length
				? ["Included within scope — " + included.join(", ")]
				: []),
			offer.terms,
		],
		fields(["budget", "time", "name", "email", "notes"]),
		[
			"One-time design fee — " + cost.once,
			"Monthly support — " + cost.monthly,
			...(support ? [care.terms] : []),
			...(cost.quote.length
				? [
						"Quote separately — " +
							cost.quote
								.map((feature) => outcomes[features.indexOf(feature)])
								.join(", "),
					]
				: []),
			cost.review
				? "A written quote is needed. The estimate excludes unpriced requests."
				: "Indicative fee subject to written scope.",
			"USD · No enquiry sent.",
		],
	];
	const brief = [
		"Ashwove Studio  /  Website brief",
		...groups.flatMap((items, n) => [
			n === 3 ? "Estimate" : steps[n],
			...(items.length ? items : ["No details added"]),
		]),
	].join("\n\n");
	const moved = useRef<number | null>(null);
	function navigate(n: number) {
		moved.current = n;
		go(n);
	}
	useLayoutEffect(() => {
		if (moved.current !== step) return;
		moved.current = null;
		title.current?.focus({ preventScroll: true });
		title.current?.closest("form")?.scrollIntoView({ block: "start" });
	}, [step]);
	useEffect(() => {
		function resetPlan() {
			editGroup(false);
			go(0);
		}
		addEventListener("choose-plan", resetPlan);
		return () => removeEventListener("choose-plan", resetPlan);
	}, []);
	function input(k: Field) {
		const required = k === "goal";
		const props = {
			id: k,
			required,
			value: data[k] || "",
			maxLength: 1200,
			onChange: (
				e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
			) => {
				e.currentTarget.setCustomValidity("");
				set({ ...data, [k]: e.target.value });
			},
		};
		return (
			<label key={k} htmlFor={k}>
				{labels[k]}
				<small>{required ? " · Required" : " · Optional"}</small>
				{["notes", "goal", "visual"].includes(k) ? (
					<textarea {...props} />
				) : (
					<input
						type={k === "email" ? "email" : k === "url" ? "url" : "text"}
						placeholder={
							k === "url"
								? "https://…"
								: ["budget", "time"].includes(k)
									? "It’s fine to say you’re not sure"
									: ""
						}
						pattern={k === "url" ? "https?://.+" : undefined}
						{...props}
					/>
				)}
			</label>
		);
	}
	function options(
		title: string,
		list: readonly string[],
		selected: string,
		update: (s: string) => void,
	) {
		return (
			<fieldset>
				<legend>{title}</legend>
				{list.map((s) => (
					<button
						key={s}
						type="button"
						aria-pressed={s === selected}
						onClick={() => update(s)}
					>
						{s}
					</button>
				))}
			</fieldset>
		);
	}
	function change(kind: Kind) {
		if (kind === "Redesign") {
			select(lastRedesign.current);
			return;
		}
		select(
			Object.keys(offers).find((key) => offers[key].kind === kind) || "starter",
		);
	}
	return (
		<section id="start">
			<aside>
				<h2>
					Plan your <i>redesign</i>
				</h2>
				<div aria-live="polite">
					<strong>{offer.name}</strong>
					<p>{total}</p>
					{cost.review && (
						<small>Written quote needed. Unpriced work excluded.</small>
					)}
					{cost.quote.length > 0 && (
						<p>
							Quote separately ·{" "}
							{cost.quote
								.map((feature) => outcomes[features.indexOf(feature)])
								.join(", ")}
						</p>
					)}
				</div>
			</aside>
			<form
				data-step={step}
				onSubmit={(e) => {
					e.preventDefault();
					const goal = e.currentTarget.querySelector("textarea");
					if (step === 0 && !data.goal?.trim()) {
						goal?.setCustomValidity("Please describe a goal.");
						goal?.reportValidity();
						return;
					}
					if (step < 3) {
						navigate(editing ? 3 : step + 1);
						editGroup(false);
					}
				}}
			>
				<div className="rail">
					{steps.map((name, n) => (
						<button
							type="button"
							key={name}
							aria-current={step === n ? "step" : undefined}
							disabled={n >= step}
							onClick={() => {
								editGroup(false);
								navigate(n);
							}}
						>
							{name}
						</button>
					))}
				</div>
				<h3 key={step} tabIndex={-1} ref={title}>
					{step + 1} / 4　{steps[step]}
				</h3>
				{step === 0 && (
					<>
						{options("What needs work?", kinds, offer.kind, (v) =>
							change(v as Kind),
						)}

						<p>Describe your existing site. Nothing is sent to the studio.</p>
						<div className="pair">
							{input("business")}
							{input("type")}
						</div>
						{input("url")}
						{input("goal")}
					</>
				)}
				{step === 1 && (
					<>
						{offer.kind === "Redesign" &&
							options(
								"How many pages need work?",
								sizeLabels,
								sizeLabels[packageIds.indexOf(id)],
								(v) => select(packageIds[sizeLabels.indexOf(v)]),
							)}
						<p className="scope">
							{offer.description} {cost.once}
							{offer.price ? " one-time" : ""}
						</p>
						<details>
							<summary>What does that cover?</summary>
							<p>{offer.terms}</p>
						</details>
						{options(
							"How should it feel?",
							["Quiet", "Expressive", "Playful", "Recommend a direction"],
							look,
							choose,
						)}
						<details>
							<summary>Style notes & references</summary>
							{input("visual")}
						</details>
						<details className="needs">
							<summary>
								Editing, bookings & other features{" "}
								{cost.quote.length > 0
									? "(" + cost.quote.length + " to quote)"
									: ""}
							</summary>
							{options(
								"Who will change the text and pictures?",
								[
									"Our team will update the site",
									"We’ll ask the studio",
									"Advise me",
								],
								cms,
								edit,
							)}
							<fieldset>
								<legend>What should people be able to do?</legend>
								<p>
									These options need a separate quote. Leave them blank if
									unsure.
								</p>
								{features.map((f, n) =>
									n === 2 || offer.includes.includes(n) ? null : (
										<button
											key={f}
											type="button"
											aria-pressed={
												extras.includes(n) || offer.includes.includes(n)
											}
											onClick={() =>
												pick(
													extras.includes(n)
														? extras.filter((x) => x !== n)
														: [...extras, n],
												)
											}
										>
											{outcomes[n]}
											{" + quote"}
										</button>
									),
								)}
							</fieldset>
							{extras.includes(7) && (
								<p>
									Connecting other systems needs a feasibility check and
									separate pricing. For a redesign, we’ll review the Advanced
									scope.
								</p>
							)}
							{tools && input("integrations")}
						</details>
						<fieldset>
							<legend>After launch</legend>
							<button
								type="button"
								aria-pressed={support}
								onClick={() => toggle(!support)}
							>
								{care.name} · {money(care.price)}/month
							</button>
							<details>
								<summary>What does Care include?</summary>
								<p>{care.terms}</p>
							</details>
						</fieldset>
					</>
				)}
				{step === 2 && (
					<>
						<p>
							Everything here is optional. Your brief stays in this tab until
							you download or print it. No enquiry is sent.
						</p>
						<div className="pair">
							{input("budget")}
							{input("time")}
							{input("name")}
							{input("email")}
						</div>
						{input("notes")}
					</>
				)}
				{step === 3 && (
					<>
						<div className="sheet">
							<h4>{data.business || "Website project"}</h4>
							{groups.map((items, n) => (
								<section key={steps[n]}>
									<h5>
										{n === 3 ? "Estimate" : steps[n]}
										<button
											type="button"
											aria-label={"Edit " + (n === 3 ? "estimate" : steps[n])}
											onClick={() => {
												editGroup(true);
												navigate(n === 3 ? 1 : n);
											}}
										>
											Edit
										</button>
									</h5>
									{items.length ? (
										items.map((part, i) => (
											<p key={String(i) + part.slice(0, 5)}>{part}</p>
										))
									) : (
										<p>No details added</p>
									)}
								</section>
							))}
						</div>
						<p>
							Save this copy for your conversation with the studio. Online
							delivery is unavailable.
						</p>
						<div className="actions">
							<a
								download="Ashwove-brief.txt"
								href={
									"data:text/plain;charset=utf-8," + encodeURIComponent(brief)
								}
							>
								Download brief ↓
							</a>
							<button type="button" onClick={() => window.print()}>
								Print brief
							</button>
						</div>
					</>
				)}
				<div className="compactCost" aria-hidden="true">
					{offer.name} · {total}
					{cost.review ? " · Quote needed" : ""}
				</div>
				<div className="actions">
					{step > 0 && (
						<button
							type="button"
							onClick={() => {
								editGroup(false);
								navigate(step - 1);
							}}
						>
							← Back
						</button>
					)}
					{step < 3 ? (
						<button key="advance" type="submit" className="action">
							{editing
								? "Update review"
								: step === 2
									? "Review brief"
									: "Continue"}{" "}
							→
						</button>
					) : (
						<button
							key="edit"
							type="button"
							onClick={() => {
								editGroup(false);
								navigate(0);
							}}
						>
							Edit from the beginning
						</button>
					)}
				</div>
			</form>
		</section>
	);
}
