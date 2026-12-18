import { simulate } from "../edge/demo-visit.mjs";
import preview from "./preview.mjs";
import { review } from "./mode.mjs";
// Netlify Edge guard. The native form endpoint accepts only the
// validated server-side dispatch. Browsers may send JSON to the API.
async function same(a, b) {
	if (!a || !b || b.length < 40) return false;
	const digest = async (s) =>
		new Uint8Array(
			await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)),
		);
	const [left, right] = await Promise.all([digest(a), digest(b)]);
	return left.reduce((d, x, i) => d | (x ^ right[i]), 0) === 0;
}
export default async (request, context) => {
	const url = new URL(request.url);
	const deny = (status = 404) =>
		new Response(null, {
			status,
			headers: {
				"Cache-Control": "no-store",
				"X-Robots-Tag": "noindex",
				...(status === 401
					? { "WWW-Authenticate": 'Basic realm="Ashwove comparison"' }
					: {}),
			},
		});
	if (url.origin !== Netlify.env.get("ASHWOVE_SITE")) return deny();
	if (!review && url.pathname === "/projects/little-rill/sample-visit") {
		return simulate(request, {
			PROGRAMMES: JSON.stringify([
				"Little explorers (ages 3–4)",
				"Growing together (ages 4–5)",
				"Help me choose",
			]),
		});
	}
	if (request.method === "POST" && url.pathname === "/received.html") {
		if (
			!(await same(
				request.headers.get("x-ashwove-delivery"),
				Netlify.env.get("FORM_DELIVERY_KEY"),
			))
		)
			return deny();
		return context.next();
	}
	if (
		!["GET", "HEAD"].includes(request.method) &&
		!(
			url.pathname === "/api/enquiry" &&
			request.method === "POST" &&
			request.headers.get("content-type")?.split(";")[0] === "application/json"
		)
	)
		return deny();
	if (
		url.pathname.startsWith("/.netlify/") ||
		url.pathname === "/received.html"
	)
		return deny();
	if (!review) {
		if (/^\/projects\/(frequency|vellum|little-rill)\//.test(url.pathname)) {
			const result = await context.next();
			if (
				result.ok &&
				result.headers.get("content-type")?.includes("text/html")
			) {
				result.headers.set(
					"Content-Security-Policy",
					"default-src 'self'; base-uri 'none'; object-src 'none'; form-action 'none'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'self'; frame-src 'none'",
				);
			} else if (
				result.ok &&
				/[.](webp|png|woff2?|svg|mp3|jpg|ico)$/.test(url.pathname)
			)
				result.headers.set("Cache-Control", "public, max-age=86400");
			return result;
		}
		if (url.pathname.startsWith("/_preview/")) return deny();
		return context.next();
	}
	const header = request.headers.get("authorization") || "";
	const hash = Array.from(
		new Uint8Array(
			await crypto.subtle.digest("SHA-256", new TextEncoder().encode(header)),
		),
		(b) => b.toString(16).padStart(2, "0"),
	).join("");
	if (!header || !(await same(hash, Netlify.env.get("REVIEW_HASH"))))
		return deny(401);
	if (url.pathname.startsWith("/_preview/"))
		return preview(request, Netlify.env.get("FRAME_KEY"));
	const result = await context.next();
	result.headers.set("Cache-Control", "no-store");
	result.headers.set("X-Robots-Tag", "noindex");
	return result;
};
// Netlify authenticates event handlers using its platform signature.
// The event function has no browser route and returns no customer data.
export const config = {
	path: "/*",
	excludedPath: "/.netlify/functions/submission-created",
	onError: "fail",
};
