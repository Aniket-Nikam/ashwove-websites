import { getStore } from "@netlify/blobs";
import { review } from "./mode.mjs";
import { submit } from "./forms.mjs";
import { createHash } from "node:crypto";
export default async (request, context) => {
	const origin = process.env.ASHWOVE_SITE;
	if (
		new URL(request.url).pathname !== "/api/enquiry" ||
		(review &&
			(!process.env.REVIEW_HASH ||
				createHash("sha256")
					.update(request.headers.get("authorization") || "")
					.digest("hex") !== process.env.REVIEW_HASH))
	)
		return new Response(null, { status: 404 });
	return submit(request, {
		origin,
		ip: context.ip,
		secret: process.env.FORM_DELIVERY_KEY,
		store: getStore({ name: "receipts", consistency: "strong" }),
	});
};
export const config = { path: "/api/enquiry" };
