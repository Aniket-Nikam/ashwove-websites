export default async (request, key) => {
	const url = new URL(request.url);
	const id = url.pathname.split("/").at(-1);
	if (
		!key ||
		key.length < 40 ||
		url.pathname !== "/_preview/" + id ||
		!["frequency", "little-rill", "vellum"].includes(id) ||
		request.method !== "GET" ||
		request.headers.get("sec-fetch-site") !== "same-origin" ||
		request.headers.get("sec-fetch-dest") !== "empty" ||
		request.headers.get("X-Ashwove-Preview") !== "frame"
	)
		return new Response(null, { status: 403 });
	const exp = Date.now() + 30000;
	const encoder = new TextEncoder();
	const signer = await crypto.subtle.importKey(
		"raw",
		encoder.encode(key),
		{ name: "HMAC", hash: "SHA-256" },
		false,
		["sign"],
	);
	const bytes = await crypto.subtle.sign(
		"HMAC",
		signer,
		encoder.encode("entry/" + id + "/" + exp),
	);
	const signature = Array.from(new Uint8Array(bytes), (b) =>
		b.toString(16).padStart(2, "0"),
	).join("");
	return Response.json(
		{ proof: exp + "." + signature },
		{ headers: { "Cache-Control": "no-store" } },
	);
};
