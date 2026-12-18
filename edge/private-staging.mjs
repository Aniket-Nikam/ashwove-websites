import { bootstrap, exchange, session } from "./preview-session.mjs";
import contact, { Inbox } from "./contact.mjs";
import audio from "./audio.mjs";
export { Inbox };
export { SchoolBridge } from "./school-bridge.mjs";

export default {
	async fetch(request, env) {
		const deny = () =>
			new Response("Private Ashwove staging", {
				status: 401,
				headers: {
					"WWW-Authenticate":
						'Basic realm="Ashwove private staging", charset="UTF-8"',
					"Cache-Control": "no-store",
					"X-Robots-Tag": "noindex",
					"X-Content-Type-Options": "nosniff",
				},
			});
		if (!env.STAGING_AUTH || env.STAGING_AUTH.length < 40) return deny();
		const supplied = request.headers.get("Authorization") || "";
		const hash = async (value) =>
			new Uint8Array(
				await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)),
			);
		const a = await hash(supplied),
			b = await hash(env.STAGING_AUTH);
		let mismatch = 0;
		for (let i = 0; i < a.length; i++) mismatch |= a[i] ^ b[i];

		const path = new URL(request.url).pathname;
		if (env.STAGING_PROJECT && path === "/_session")
			return exchange(request, env);
		if (
			mismatch &&
			(path.startsWith("/_origin/") || !(await session(request, env)))
		)
			return deny();
		if (!env.STAGING_PROJECT && path.startsWith("/_preview/"))
			return bootstrap(request, env, path.slice(10));
		let result;
		if (env.STAGING_PROJECT === "little-rill") {
			if (!env.SCHOOL || !env.RILL_ORIGIN_KEY)
				return new Response("Preview unavailable", { status: 503 });
			if (path === "/_origin/connect") {
				if (
					request.headers.get("X-Ashwove-Origin") !== env.RILL_ORIGIN_KEY ||
					request.headers.get("Upgrade") !== "websocket"
				)
					return new Response(null, { status: 403 });
				return env.SCHOOL.get(env.SCHOOL.idFromName("school")).fetch(request);
			}
			if (
				path.startsWith("/wp-content/") ||
				path.startsWith("/wp-includes/") ||
				path === "/ash-arrival.js"
			) {
				result = await env.ASSETS.fetch(
					new Request(request.url, { method: request.method }),
				);
			} else
				result = await env.SCHOOL.get(env.SCHOOL.idFromName("school")).fetch(
					request,
				);
		} else if (env.STAGING_PROJECT === "frequency" && path.endsWith(".mp3"))
			result = await audio.fetch(request, env);
		else
			result =
				path === "/api/enquiry" && !env.STAGING_PROJECT
					? await contact.fetch(request, env)
					: await env.ASSETS.fetch(request);
		const headers = new Headers(result.headers);
		headers.set("Cache-Control", "no-store");
		headers.set("X-Robots-Tag", "noindex");
		headers.set("Strict-Transport-Security", "max-age=31536000");
		return new Response(result.body, { status: result.status, headers });
	},
};
