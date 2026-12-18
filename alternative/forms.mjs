import { validate } from "../validation.mjs";
import { createHmac, randomUUID } from "node:crypto";

export const form = "ashwove-enquiry";
export function fields(brief, reference) {
	const { preserve, requirements, estimate, ...data } = brief;
	return {
		reference,
		...data,
		preserve: preserve.join(", "),
		requirements: requirements.join(", "),
		once: estimate.once,
		monthly: estimate.monthly,
		quote: estimate.quote.join(", "),
		review: estimate.review ? "Yes" : "No",
	};
}
const reply = (status, receipt) =>
	Response.json(receipt ? { accepted: true, receipt } : {}, {
		status,
		headers: {
			"Cache-Control": "no-store",
			"X-Content-Type-Options": "nosniff",
			...(status === 429 ? { "Retry-After": "600" } : {}),
		},
	});
function waiting(reference) {
	// A provider acknowledgement is not a verified form submission.
	console.info("Enquiry awaiting verification", reference);
	return Response.json(
		{ accepted: false, pending: true },
		{
			status: 202,
			headers: { "Cache-Control": "no-store", "Retry-After": "5" },
		},
	);
}
export async function confirm(store, data) {
	if (!/^[a-f0-9-]{36}$/.test(data.reference)) return;
	const key = "confirmed/" + data.reference;
	const row = await store.getWithMetadata(key, { type: "json" });
	if (row?.data?.pending)
		await store.setJSON(
			key,
			{ time: row.data.time, verified: true },
			{ onlyIfMatch: row.etag },
		);
}
async function reserve(store, key, value, lifetime) {
	const row = await store.getWithMetadata(key, { type: "json" });
	if (row && value.time - row.data.time < lifetime)
		return { data: row.data, owner: false };
	const { modified } = await store.setJSON(
		key,
		value,
		row ? { onlyIfMatch: row.etag } : { onlyIfNew: true },
	);
	return modified
		? { data: value, owner: true }
		: { data: await store.get(key, { type: "json" }), owner: false };
}
async function count(store, key, time, period, max) {
	for (let i = 0; i < 5; i++) {
		const old = await store.getWithMetadata(key, { type: "json" });
		const current = old?.data.times.filter((t) => t > time - period) || [];
		if (current.length >= max) return false;
		const next = await store.setJSON(
			key,
			{ time, times: [...current, time] },
			old ? { onlyIfMatch: old.etag } : { onlyIfNew: true },
		);
		if (next.modified) return true;
	}
	return false;
}
export async function submit(
	request,
	{ origin, ip, secret, store, send = fetch, now = Date.now(), checks = 7 },
) {
	try {
		if (!secret || secret.length < 40 || !ip || !origin) return reply(503);
		if (
			request.method !== "POST" ||
			new URL(request.url).origin !== origin ||
			request.headers.get("origin") !== origin ||
			request.headers.get("content-type")?.split(";")[0] !== "application/json"
		)
			return reply(403);
		if (Number(request.headers.get("content-length")) > 16384)
			return reply(413);
		const hash = (s) => createHmac("sha256", secret).update(s).digest("hex");
		if (!(await count(store, "ip/" + hash(ip), now, 600000, 10)))
			return reply(429);
		const bytes = await request.arrayBuffer();
		if (bytes.byteLength > 16384) return reply(413);
		let input;
		try {
			input = JSON.parse(new TextDecoder().decode(bytes));
		} catch {
			return reply(400);
		}
		const brief = validate(input);
		if (!brief) return reply(422);
		const digest = hash(JSON.stringify(brief));
		const key = "request/" + input.requestId;
		const previous = await store.get(key, { type: "json" });
		if (previous && previous.digest !== digest) return reply(409);
		const entry = previous
			? { data: previous, owner: false }
			: await reserve(
					store,
					"brief/" + digest,
					{ time: now, reference: randomUUID(), digest },
					600000,
				);
		const { reference } = entry.data;
		if (!previous) {
			const bound = await reserve(store, key, entry.data, 30 * 86400000);
			if (bound.data.digest !== digest) return reply(409);
			if (bound.data.reference !== reference) return reply(503);
		}
		const confirmed = "confirmed/" + reference;
		// Claim the actual dispatch independently from the request binding.
		// A failed quota check or interrupted reservation must remain retryable.
		const state = await store.getWithMetadata(confirmed, { type: "json" });
		if (state?.data?.verified) return reply(201, reference);
		// A retry after the verification window checks authoritative state
		// immediately. Never replay an uncertain or quarantined delivery.
		if (state?.data?.pending && now - state.data.time >= 12000)
			return waiting(reference);
		if (!state || state.data.rejected) {
			if (!(await count(store, "daily", now, 86400000, 80))) return reply(503);
			const claim = await store.setJSON(
				confirmed,
				{ time: now, pending: true },
				state ? { onlyIfMatch: state.etag } : { onlyIfNew: true },
			);
			if (!claim.modified) return reply(503);
			const body = new URLSearchParams({
				"form-name": form,
				website2: "",
				...fields(brief, reference),
			});
			// A native Forms HTTP acknowledgement can include spam. Only the
			// platform's verified event may complete this receipt.
			const result = await send(origin + "/received.html", {
				method: "POST",
				redirect: "manual",
				signal: AbortSignal.timeout(5000),
				headers: {
					"X-Ashwove-Delivery": secret,
					"Content-Type": "application/x-www-form-urlencoded",
				},
				body,
			});
			if ([400, 401, 403, 404, 413, 422, 429].includes(result.status)) {
				const pending = await store.getWithMetadata(confirmed, {
					type: "json",
				});
				if (pending?.data?.pending)
					await store.setJSON(
						confirmed,
						{ time: now, rejected: true },
						{ onlyIfMatch: pending.etag },
					);
				return reply(503);
			}
			if (!result.ok && ![302, 303].includes(result.status)) {
				console.warn("Uncertain Forms dispatch", reference, result.status);
				return waiting(reference);
			}
		}
		for (let i = 0; i < checks; i++) {
			if (i) await new Promise((resolve) => setTimeout(resolve, 500));
			if ((await store.get(confirmed, { type: "json" }))?.verified)
				return reply(201, reference);
		}
		return waiting(reference);
	} catch {
		console.error("Enquiry processing failed before confirmation");
		return reply(503);
	}
}
