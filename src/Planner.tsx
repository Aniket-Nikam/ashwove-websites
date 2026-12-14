import { useState, useRef } from "react";
import {
	calculate,
	offers,
	features,
	care,
	money,
	kinds,
	type Kind,
} from "./catalog";
import { Thread } from "./Thread";
const steps = ["Direction", "Features", "Details", "Brief"];
const labels = {
	business: "Business or organisation",
	type: "Business type",
	url: "Existing website URL",
	goal: "What should visitors be able to do?",
	visual: "Colours, references or creative preferences",
	integrations: "Which tools or providers?",
	budget: "Budget range",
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
	const title = useRef<HTMLHeadingElement>(null);
	const offer = offers[id],
		existing = offer.kind !== "New website",
		tools = [...extras, ...offer.includes].some((n) => [1, 4, 7].includes(n)),
		request = [...extras, ...(cms === "I need an editor" ? [2] : [])];
	const cost = calculate(
		id,
		request,
		support,
		!!data.notes?.trim() || !!(tools && data.integrations?.trim()),
	);
	const included = offer.includes.map((n) => features[n]);
	const total =
		cost.once + (offer.price ? " one-time" : "") + " · " + cost.monthly;
	const brief = [
		"Ashwove Studio  /  Website brief",
		offer.kind + " — " + offer.name,
		offer.terms,
		"Creative direction — " + look,
		"Editing — " + cms,
		...(included.length
			? ["Included within scope — " + included.join(", ")]
			: []),
		...(cost.quote.length
			? ["Quote separately — " + cost.quote.join(", ")]
			: []),
		...Object.entries(labels)
			.filter(
				([k]) =>
					(k !== "url" || existing) &&
					(k !== "integrations" || tools) &&
					data[k as Field]?.trim(),
			)
			.map(([k, label]) => label + " — " + data[k as Field]?.trim()),
		total,
		support ? care.terms : "",
		cost.review
			? "Written quote required. Unpriced work is excluded."
			: "Indicative fee subject to written scope.",
		"USD · No enquiry sent.",
	]
		.filter(Boolean)
		.join("\n\n");
	function navigate(n: number) {
		go(n);
		requestAnimationFrame(() => {
			title.current?.focus({ preventScroll: true });
			title.current?.scrollIntoView({ block: "start" });
		});
	}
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
				{required ? " (required)" : ""}
				{["notes", "goal", "visual"].includes(k) ? (
					<textarea {...props} />
				) : (
					<input
						type={k === "email" ? "email" : k === "url" ? "url" : "text"}
						placeholder={k === "url" ? "https://…" : ""}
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
		select(
			Object.keys(offers).find((key) => offers[key].kind === kind) || "new",
		);
	}
	return (
		<section id="start">
			<aside>
				<h2>
					Start <i>a project</i>
				</h2>
				<div className="signature">
					<Thread
						tension={
							1 +
							step * 4 +
							extras.length * 6 +
							[
								"Quiet",
								"Expressive",
								"Playful",
								"Recommend a direction",
							].indexOf(look) *
								9 +
							Object.keys(offers).indexOf(id) * 4 +
							(support ? 12 : 0)
						}
					/>
				</div>
				<div aria-live="polite">
					<strong>{offer.name}</strong>
					<p>{total}</p>
					{cost.review && (
						<small>Written quote needed. Unpriced work excluded.</small>
					)}
					{cost.quote.length > 0 && (
						<p>Quote separately · {cost.quote.join(", ")}</p>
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
					if (step < 3) navigate(step + 1);
				}}
			>
				<div className="rail">
					{steps.map((name, n) => (
						<button
							type="button"
							key={name}
							aria-current={step === n ? "step" : undefined}
							disabled={n >= step}
							onClick={() => navigate(n)}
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
						{options("What are we working on?", kinds, offer.kind, (v) =>
							change(v as Kind),
						)}
						{offer.kind === "Redesign" &&
							options(
								"Redesign scope",
								Object.values(offers)
									.filter((o) => o.kind === "Redesign")
									.map((o) => o.name),
								offer.name,
								(v) =>
									select(
										Object.keys(offers).find((k) => offers[k].name === v) || id,
									),
							)}
						<p className="scope">{offer.terms}</p>
						{input("business")}
						{input("type")}
						{existing && input("url")}
						{input("goal")}
					</>
				)}
				{step === 1 && (
					<>
						{options(
							"How should it feel?",
							["Quiet", "Expressive", "Playful", "Recommend a direction"],
							look,
							choose,
						)}
						{input("visual")}
						{options(
							"Content management",
							["I need an editor", "No staff editing", "Advise me"],
							cms,
							edit,
						)}
						<fieldset>
							<legend>Functions & additions</legend>
							<p>
								Included items are locked. Select any other item to add it to
								the written quote.
							</p>
							{features.map((f, n) =>
								n === 2 ? null : (
									<button
										key={f}
										type="button"
										disabled={offer.includes.includes(n)}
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
										{f}
										{offer.includes.includes(n) ? " · included" : " + quote"}
									</button>
								),
							)}
						</fieldset>
						{tools && input("integrations")}
						<fieldset>
							<legend>After launch</legend>
							<button
								type="button"
								aria-pressed={support}
								onClick={() => toggle(!support)}
							>
								{care.name} · {money(care.price)}/month
							</button>
							<p>{care.terms}</p>
						</fieldset>
					</>
				)}
				{step === 2 && (
					<>
						<p>
							Everything here is optional. Your brief stays in this tab until
							you download or print it. No enquiry is sent.
						</p>
						{input("budget")}
						{input("time")}
						{input("name")}
						{input("email")}
						{input("notes")}
					</>
				)}
				{step === 3 && (
					<>
						<div className="sheet">
							<h4>{data.business || "Website project"}</h4>
							{brief
								.split("\n\n")
								.slice(1)
								.map((part, n) => (
									<p key={String(n) + part.slice(0, 5)}>{part}</p>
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
						<button type="button" onClick={() => navigate(step - 1)}>
							← Back
						</button>
					)}
					{step < 3 ? (
						<button key="advance" type="submit" className="action">
							{step === 2 ? "Review brief" : "Continue"} →
						</button>
					) : (
						<button key="edit" type="button" onClick={() => navigate(0)}>
							Edit from the beginning
						</button>
					)}
				</div>
			</form>
		</section>
	);
}
