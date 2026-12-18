// Only the canonical Pages host can reach the candidate. Preview aliases fail closed.
export default {
	async fetch(request, env) {
		const url = new URL(request.url);
		if (url.origin !== "https://ashwove.pages.dev")
			return new Response(null, { status: 404 });
		if (url.pathname === "/api/enquiry" || env.REVIEW === "yes") {
			if (!env.ENQUIRIES) return new Response(null, { status: 503 });
			return env.ENQUIRIES.fetch(request);
		}
		return env.ASSETS.fetch(request);
	},
};
