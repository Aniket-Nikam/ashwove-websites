import { calculate, offers, features } from "./src/catalog.ts";

const fields = [
	"business",
	"country",
	"name",
	"email",
	"url",
	"goal",
	"tools",
	"notes",
	"time",
	"budget",
];
const required = ["business", "country", "email", "url", "goal"];
const clean = (s) =>
	typeof s === "string" && s.length <= 420 && !/[\p{Cc}\p{Cf}]/u.test(s);
const indices = (a, n) =>
	Array.isArray(a) &&
	a.length <= n &&
	new Set(a).size === a.length &&
	a.every((x) => Number.isInteger(x) && x >= 0 && x < n);
export function validate(input) {
	if (!input || typeof input !== "object" || Array.isArray(input)) return;
	const { data, id, extras, support, kept, website2, requestId } = input;
	if (
		!data ||
		typeof data !== "object" ||
		Array.isArray(data) ||
		Object.keys(data).some((k) => !fields.includes(k) || !clean(data[k])) ||
		!required.every((k) => data[k]?.trim()) ||
		website2 !== "" ||
		typeof requestId !== "string" ||
		!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(
			requestId,
		) ||
		typeof id !== "string" ||
		(id !== "" && !Object.hasOwn(offers, id)) ||
		typeof support !== "boolean" ||
		!indices(kept, 3) ||
		!indices(extras, features.length)
	)
		return;
	const body = Object.fromEntries(
		fields.map((k) => [k, data[k]?.trim() || ""]),
	);
	if (
		body.email.length > 254 ||
		!/^[^\s@<>]+@[^\s@<>]+\.[a-z]{2,}$/i.test(body.email) ||
		!/^(https?:\/\/)?[a-z0-9.-]+\.[a-z]{2,}(\/[^\s]*)?$/i.test(body.url)
	)
		return;
	try {
		const u = new URL(
			/^https?:/i.test(body.url) ? body.url : "https://" + body.url,
		);
		if (u.hostname.includes("..") || u.hostname.startsWith(".")) return;
	} catch {
		return;
	}
	if (
		![
			"",
			"Not sure yet",
			"Under $500",
			"$500–999",
			"$1,000–1,499",
			"$1,500+",
		].includes(body.budget) ||
		!["", "Not sure yet", "Within a month", "1–3 months", "Flexible"].includes(
			body.time,
		)
	)
		return;
	if (
		!(
			id === "pro" ||
			id === "advanced" ||
			extras.some((n) => [1, 4, 7].includes(n))
		)
	)
		body.tools = "";
	const estimate = calculate(
		id || "repair",
		extras,
		support,
		!!(body.notes || body.tools),
	);
	if (!id) estimate.once = "To confirm";
	if (body.notes) estimate.quote.push("Additional requests");
	if (body.tools) estimate.quote.push("Provider compatibility review");
	return {
		...body,
		service: offers[id]?.name || "Website redesign · scope to confirm",
		preserve: kept.map((i) => ["Brand", "Content", "Systems"][i]),
		requirements: extras.map((i) => features[i]),
		estimate,
	};
}
