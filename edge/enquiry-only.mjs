import { endpoint } from "./contact.mjs";
export { Inbox } from "./contact.mjs";
export default {
	fetch(request, env) {
		return new URL(request.url).pathname === "/api/enquiry"
			? endpoint(request, env)
			: new Response(null, { status: 404 });
	},
};
