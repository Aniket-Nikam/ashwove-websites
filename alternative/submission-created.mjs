import { getStore } from "@netlify/blobs";
import { confirm } from "./forms.mjs";
// The deployed runtime invokes the filename-based Forms subscription.
export default async function submission(request) {
	const { payload } = await request.json();
	if (!payload?.data?.reference) return new Response(null, { status: 400 });
	await confirm(
		getStore({ name: "receipts", consistency: "strong" }),
		payload.data,
	);
	return new Response(null, { status: 204 });
}
