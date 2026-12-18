const staging = new Map(
	["frequency", "vellum", "little-rill"].map((id) => [
		id,
		"https://ashwove-" +
			(id === "little-rill" ? "rill" : id) +
			"-staging.ashwovestudio.workers.dev",
	]),
);
const comparison = new Map(
	[...staging].map(([id, url]) => [id, url.replace("-staging.", "-compare.")]),
);
export const alternative = "https://ashwove.netlify.app";
export function supportsAlternative(env) {
	return (
		env.SITE === "https://ashwove.pages.dev" &&
		env.SECOND_REVIEW === alternative
	);
}
function sessionKey(env) {
	return env.SITE === "https://ashwove.pages.dev"
		? env.STAGING_AUTH + "/comparison"
		: env.STAGING_AUTH;
}
function projects(env) {
	return env.SITE === "https://ashwove.pages.dev" ? comparison : staging;
}
const cookie = "__Host-ash-preview";
const common = {
	"Cache-Control": "no-store",
	"X-Robots-Tag": "noindex",
	"Referrer-Policy": "strict-origin",
};
const encode = (s) => new TextEncoder().encode(s);
async function sign(secret, kind, id, expires) {
	const key = await crypto.subtle.importKey(
		"raw",
		encode(secret),
		{ name: "HMAC", hash: "SHA-256" },
		false,
		["sign"],
	);
	const bytes = await crypto.subtle.sign(
		"HMAC",
		key,
		encode([kind, id, expires].join("/")),
	);
	return (
		expires +
		"." +
		Array.from(new Uint8Array(bytes), (b) =>
			b.toString(16).padStart(2, "0"),
		).join("")
	);
}
async function valid(secret, kind, id, value) {
	if (!/^\d{13}\.[a-f0-9]{64}$/.test(value)) return false;
	const expires = Number(value.slice(0, 13));
	if (expires <= Date.now()) return false;
	const expected = await sign(secret, kind, id, expires);
	let diff = 0;
	for (let i = 0; i < expected.length; i++)
		diff |= expected.charCodeAt(i) ^ value.charCodeAt(i);
	return diff === 0;
}
// Only a Basic-authenticated studio frame can request this intermediate document.
// POST keeps the short-lived proof out of URLs, referrers and browser history.
export async function bootstrap(request, env, id) {
	const host = projects(env).get(id);
	// The Pages viewer posts from the initial blank frame so Back cannot
	// revisit a self-submitting intermediate document.
	if (
		host &&
		env.SITE === "https://ashwove.pages.dev" &&
		request.method === "GET" &&
		request.headers.get("sec-fetch-site") === "same-origin" &&
		request.headers.get("sec-fetch-dest") === "empty" &&
		request.headers.get("X-Ashwove-Preview") === "frame"
	)
		return Response.json(
			{ proof: await sign(sessionKey(env), "entry", id, Date.now() + 30000) },
			{ headers: common },
		);
	if (
		!host ||
		request.method !== "GET" ||
		request.headers.get("sec-fetch-dest") !== "iframe" ||
		request.headers.get("sec-fetch-site") !== "same-origin"
	)
		return new Response(null, { status: 403, headers: common });
	const proof = await sign(sessionKey(env), "entry", id, Date.now() + 30000);
	const nonce = crypto.randomUUID();
	return new Response(
		'<!doctype html><form method="post" action="' +
			host +
			'/_session"><input type="hidden" name="proof" value="' +
			proof +
			'"></form><script nonce="' +
			nonce +
			'">document.forms[0].submit()</script>',
		{
			headers: {
				...common,
				"Content-Type": "text/html; charset=utf-8",
				"Content-Security-Policy":
					"default-src 'none'; base-uri 'none'; frame-ancestors 'self'; form-action " +
					host +
					"; script-src 'nonce-" +
					nonce +
					"'",
			},
		},
	);
}
export async function exchange(request, env) {
	const id = env.STAGING_PROJECT;
	const other =
		supportsAlternative(env) && request.headers.get("origin") === alternative;
	const reject = () => new Response(null, { status: 403, headers: common });
	if (
		request.method !== "POST" ||
		(!other && request.headers.get("origin") !== env.SITE) ||
		new URL(request.url).origin !== projects(env).get(id) ||
		request.headers.get("sec-fetch-dest") !== "iframe" ||
		!(Number(request.headers.get("content-length") || Infinity) <= 256)
	)
		return reject();
	const proof = new URLSearchParams(await request.text()).get("proof") || "";
	const key = other
		? Array.from(
				new Uint8Array(
					await crypto.subtle.digest(
						"SHA-256",
						encode("ashwove.netlify.app/entry/" + env.STAGING_AUTH),
					),
				),
				(b) => b.toString(16).padStart(2, "0"),
			).join("")
		: sessionKey(env);
	if (!(await valid(key, "entry", id, proof))) return reject();
	const reuse = await session(request, env, 120000);
	const value = reuse
		? ""
		: await sign(sessionKey(env), "session", id, Date.now() + 1800000);
	return new Response(null, {
		status: 303,
		headers: {
			...common,
			Location:
				projects(env).get(id) + (id === "vellum" ? "/#ashwove-entry" : "/"),
			...(reuse
				? {}
				: {
						"Set-Cookie":
							cookie +
							"=" +
							value +
							"; Path=/; Max-Age=1800; Secure; HttpOnly; SameSite=None; Partitioned",
					}),
		},
	});
}
export function session(request, env, minRemaining = 0) {
	const id = env.STAGING_PROJECT;
	if (
		!projects(env).has(id) ||
		new URL(request.url).origin !== projects(env).get(id)
	)
		return false;
	const value = (request.headers.get("cookie") || "")
		.split(/;\s*/)
		.find((c) => c.startsWith(cookie + "="));
	return (
		!!value &&
		Number(value.slice(cookie.length + 1, cookie.length + 14)) >
			Date.now() + minRemaining &&
		valid(sessionKey(env), "session", id, value.slice(cookie.length + 1))
	);
}
