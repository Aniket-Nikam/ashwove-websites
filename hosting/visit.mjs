import { simulate } from "../edge/demo-visit.mjs";
export default {
	fetch(request) {
		if (new URL(request.url).origin !== process.env.ASHWOVE_SITE)
			return new Response(null, { status: 403 });
		return simulate(request, {
			PROGRAMMES: JSON.stringify([
				"Little explorers (ages 3–4)",
				"Growing together (ages 4–5)",
				"Help me choose",
			]),
		});
	},
};
