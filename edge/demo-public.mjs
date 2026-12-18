import { simulate } from "./demo-visit.mjs";
export default {
	fetch(request, env) {
		return new URL(request.url).pathname === "/sample-visit"
			? simulate(request, env)
			: env.ASSETS.fetch(request);
	},
};
