import contact, { Inbox } from "./contact.mjs";
export { Inbox };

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
		if (mismatch) return deny();
		const result =
			new URL(request.url).pathname === "/api/enquiry"
				? await contact.fetch(request, env)
				: await env.ASSETS.fetch(request);
		const headers = new Headers(result.headers);
		headers.set("Cache-Control", "no-store");
		headers.set("X-Robots-Tag", "noindex");
		headers.set("Strict-Transport-Security", "max-age=31536000");
		return new Response(result.body, { status: result.status, headers });
	},
};
