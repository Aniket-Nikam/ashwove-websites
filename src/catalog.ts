export const kinds = ["Redesign", "New website", "Improvements"] as const;
export type Kind = (typeof kinds)[number];
export const features = [
	"Enquiry form",
	"Booking link",
	"Editable CMS",
	"Custom interactions",
	"Supported booking integration",
	"Extra pages",
	"Migration or additional languages",
	"Custom API or CRM",
	"Online shop",
	"Other functionality",
] as const;
type Offer = {
	name: string;
	kind: Kind;
	description: string;
	terms: string;
	price?: number;
	model: "fixed" | "from" | "quote";
	includes: number[];
};
const starter = [0, 1],
	professional = [...starter, 2, 3, 4];
export const offers: Record<string, Offer> = {
	home: {
		name: "Homepage refresh",
		kind: "Redesign",
		price: 299,
		model: "fixed",
		description: "A new first impression for one existing homepage.",
		terms:
			"One named homepage, limited shared layout changes and regression checks. No site migration or backend changes.",
		includes: [],
	},
	starter: {
		name: "Starter",
		kind: "Redesign",
		price: 599,
		model: "fixed",
		description: "Up to four pages for a small business that needs enquiries.",
		terms:
			"Original art direction, responsive navigation, standard enquiry form, booking links, technical page foundations, performance work, QA and one agreed deployment. CMS by separate scope.",
		includes: starter,
	},
	pro: {
		name: "Professional",
		kind: "Redesign",
		price: 999,
		model: "fixed",
		description: "Up to eight pages for teams managing content and bookings.",
		terms:
			"Applicable Starter features, editable CMS, bounded custom interactions, a standard supported booking integration, preservation of existing search settings, basic keyword and competitor review, and an authorised conversion event where applicable.",
		includes: professional,
	},
	advanced: {
		name: "Advanced",
		kind: "Redesign",
		price: 1299,
		model: "from",
		description: "Up to twelve pages for a more involved visitor journey.",
		terms:
			"Applicable Professional features, individually scoped advanced interactions, CMS or API review, enhanced search preservation and research, integration documentation and tested deployment with rollback. Feasibility review and a written quote required.",
		includes: professional,
	},
	new: {
		name: "Bespoke website",
		kind: "New website",
		model: "quote",
		description: "Build a first site around your audience and goals.",
		terms:
			"We define the visual direction, responsive pages, interactions and business features with you. Deliverables and cost follow discovery.",
		includes: [],
	},
	repair: {
		name: "Repairs & improvements",
		kind: "Improvements",
		model: "quote",
		description: "For a working site with a specific problem.",
		terms:
			"Describe the affected page or workflow. We review compatibility, agree the repair and define how to test it before quoting.",
		includes: [],
	},
};
export const care = {
	name: "Optional Care",
	price: 59,
	terms:
		"One site, month to month. Up to 30 minutes total per month for one scheduled functional check and small approved text, image or configuration edits. Compatible, backed-up updates only by agreement within that time. No rollover, emergency cover, new pages or integrations.",
};
export const terms = [
	"A page is one designed public URL. We inventory existing paths and preserve access to remaining content. Templates, content entry, migration, languages, extra pages, copywriting and branding need separate scope.",
	"Two consolidated revision rounds within scope. We correct agreed acceptance defects for 14 days independently of Care. Timing depends on access, approved content and capacity. Proposed milestones are 50% deposit and 50% on acceptance, subject to a signed agreement and payment readiness.",
	"You own and pay for hosting, domain, licences and provider accounts. Custom databases, authentication changes, ecommerce, private student records, complex integrations and platform moves require separate feasibility review and pricing.",
];
export const money = (n: number) => "$" + n.toLocaleString("en-US");
export function price(o: Offer) {
	return o.price
		? (o.model === "from" ? "From " : "") + money(o.price)
		: "Custom quote";
}
export function calculate(
	id: string,
	extras: number[],
	support: boolean,
	additional = false,
) {
	const offer = offers[id];
	const quote = [...new Set(extras)]
		.filter((n) => features[n] && !offer.includes.includes(n))
		.map((n) => features[n]);
	return {
		once: price(offer),
		monthly: support ? money(care.price) + "/month" : "No Care",
		quote,
		review: offer.model !== "fixed" || quote.length > 0 || additional,
	};
}
