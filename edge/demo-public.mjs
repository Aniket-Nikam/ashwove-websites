import { simulate } from "./demo-visit.mjs";
export default {
	async fetch(request, env) {
		const path = new URL(request.url).pathname;
		if (path === "/sample-visit") return simulate(request, env);
		const response = await env.ASSETS.fetch(request);
		if (
			path !== "/" ||
			request.headers.get("Sec-Fetch-Dest") !== "iframe" ||
			!response.ok
		)
			return response;
		// Only the embedded handoff uses the full-page paper poster.
		const frame = new Response(response.body, response);
		frame.headers.append(
			"Link",
			"</wp-content/themes/little-rill/assets/images/garden-desktop.webp>; rel=preload; as=image",
		);
		return frame;
	},
};
