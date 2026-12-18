import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID, createHash } from "node:crypto";
import { submit, confirm } from "../alternative/forms.mjs";
import gate from "../alternative/gate.mjs";
const origin = "https://ashwove.netlify.app";
const input = {
	data: {
		name: "A Example",
		business: "Studio",
		country: "Canada",
		email: "a@example.com",
		goal: "Simpler visits",
		url: "example.com",
		notes: "Keep garden",
		time: "1–3 months",
		budget: "$500–999",
		tools: "Example Calendar",
	},
	id: "starter",
	extras: [0, 1, 5],
	kept: [0, 2],
	support: true,
	requestId: randomUUID(),
	website2: "",
};
function setup() {
	const rows = new Map();
	const store = {
		async getWithMetadata(k) {
			return rows.get(k) || null;
		},
		async get(k) {
			return rows.get(k)?.data || null;
		},
		async setJSON(k, data, o) {
			if (
				(o.onlyIfNew && rows.has(k)) ||
				(o.onlyIfMatch && o.onlyIfMatch !== rows.get(k)?.etag)
			)
				return { modified: false };
			rows.set(k, { data, etag: randomUUID() });
			return { modified: true };
		},
	};
	const sent = [];
	const call = (body = input, source = origin, verified = true) =>
		submit(
			new Request(origin + "/api/enquiry", {
				method: "POST",
				headers: { origin: source, "Content-Type": "application/json" },
				body: JSON.stringify(body),
			}),
			{
				store,
				origin,
				ip: "127.0.0.1",
				checks: 1,
				secret: "s".repeat(48),
				send: async (url, options) => {
					assert.equal(url, origin + "/received.html");
					const data = Object.fromEntries(options.body);
					sent.push(data);
					if (verified === "reject") return new Response(null, { status: 429 });
					if (verified) await confirm(store, data);
					return new Response("ok");
				},
			},
		);
	return { call, sent, store };
}
test("Netlify preserves all fields and recalculates pricing before native dispatch", async () => {
	const { call, sent } = setup();
	const r = await call({ ...input, estimate: { once: "$1" } });
	assert.equal(r.status, 201);
	for (const [k, v] of Object.entries(input.data)) assert.equal(sent[0][k], v);
	assert.equal(sent[0].once, "$599");
	assert.equal(sent[0].monthly, "$59/month");
	assert.equal(sent[0].requirements, "Enquiry form, Booking link, Extra pages");
	assert.equal(sent[0].preserve, "Brand, Systems");
	assert.equal(sent[0].review, "Yes");
	assert.equal((await r.json()).receipt, sent[0].reference);
	assert.equal((await (await call()).json()).receipt, sent[0].reference);
	assert.equal((await call({ ...input, id: "pro" })).status, 409);
	assert.equal((await call({ ...input, requestId: randomUUID() })).status, 201);
	assert.equal(sent.length, 1);
});
test("HTTP 200 alone is insufficient and a delayed verified event recovers on retry", async () => {
	const { call, sent, store } = setup();
	const pending = await call(input, origin, false);
	assert.equal(pending.status, 202);
	assert.deepEqual(await pending.json(), { accepted: false, pending: true });
	assert.equal((await call()).status, 202);
	await confirm(store, sent[0]);
	assert.equal((await call()).status, 201);
	assert.equal(sent.length, 1);
});
test("Advanced with optional details omitted stays unconfirmed without a verified event", async () => {
	const { call, sent, store } = setup();
	const { business, country, email, url, goal } = input.data;
	const brief = {
		...input,
		id: "advanced",
		extras: [],
		data: { business, country, email, url, goal },
	};
	assert.equal((await call(brief, origin, false)).status, 202);
	const key = "confirmed/" + sent[0].reference;
	const row = await store.get(key);
	row.time -= 60000;
	assert.equal((await call(brief)).status, 202);
	assert.equal(sent.length, 1);
	assert.equal(sent[0].requirements, "");
	await confirm(store, sent[0]);
	assert.equal((await call(brief)).status, 201);
});
test("Explicit upstream rejection permits a retry with the same reference", async () => {
	const { call, sent } = setup();
	assert.equal((await call(input, origin, "reject")).status, 503);
	assert.equal((await call()).status, 201);
	assert.equal(sent[1].reference, sent[0].reference);
});
test("Concurrent attempts deliver only once", async () => {
	const { call, sent } = setup();
	await Promise.all([call(), call(), call()]);
	assert.equal(sent.length, 1);
	assert.equal((await call()).status, 201);
});
test("Invalid submissions and client limits prevent dispatch", async () => {
	const { call, sent } = setup();
	assert.equal((await call(input, "https://example.org")).status, 403);
	assert.equal(
		(
			await call({
				...input,
				data: { ...input.data, notes: "a".repeat(16500) },
			})
		).status,
		413,
	);
	for (let n = 0; n < 9; n++)
		assert.equal((await call({ ...input, website2: "bot" })).status, 422);
	assert.equal((await call()).status, 429);
	assert.equal(sent.length, 0);
});
test("Netlify private site and native intake deny unapproved requests", async () => {
	const config = {
		ASHWOVE_SITE: origin,
		REVIEW_LOGIN: "Basic " + "a".repeat(56),
		FORM_DELIVERY_KEY: "d".repeat(52),
	};
	config.REVIEW_HASH = createHash("sha256")
		.update(config.REVIEW_LOGIN)
		.digest("hex");
	globalThis.Netlify = { env: { get: (k) => config[k] } };
	try {
		const call = (path, headers = {}, method = "GET") =>
			gate(new Request(origin + path, { method, headers }), {
				next: () => new Response("authorized"),
			});
		assert.equal((await call("/")).status, 401);
		assert.equal(
			(await call("/", { Authorization: config.REVIEW_LOGIN })).status,
			200,
		);
		assert.equal((await call("/received.html", {}, "POST")).status, 404);
		assert.equal(
			(
				await call(
					"/",
					{ "Content-Type": "application/x-www-form-urlencoded" },
					"POST",
				)
			).status,
			404,
		);
		assert.equal(
			(
				await call(
					"/received.html",
					{ "x-ashwove-delivery": config.FORM_DELIVERY_KEY },
					"POST",
				)
			).status,
			200,
		);
	} finally {
		delete globalThis.Netlify;
	}
});
import { exchange } from "../edge/preview-session.mjs";
test("A draft ticket works only for the configured Netlify parent and requested comparison", async () => {
	const auth = "Basic " + "b".repeat(50);
	const save = { ...process.env };
	try {
		process.env.ASHWOVE_SITE = origin;
		process.env.REVIEW_HASH = createHash("sha256").update(auth).digest("hex");
		process.env.FRAME_KEY = createHash("sha256")
			.update("ashwove.netlify.app/entry/" + auth)
			.digest("hex");
		globalThis.Netlify = { env: { get: (k) => process.env[k] } };
		const r = await gate(
			new Request(origin + "/_preview/frequency", {
				headers: {
					authorization: auth,
					"sec-fetch-site": "same-origin",
					"sec-fetch-dest": "empty",
					"X-Ashwove-Preview": "frame",
				},
			}),
		);
		assert.equal(r.status, 200);
		const { proof } = await r.json();
		const call = (project, source, alt) =>
			exchange(
				new Request(
					"https://ashwove-" +
						project +
						"-compare.ashwovestudio.workers.dev/_session",
					{
						method: "POST",
						body: "proof=" + proof,
						headers: {
							origin: source,
							"sec-fetch-dest": "iframe",
							"content-length": String(proof.length + 6),
						},
					},
				),
				{
					SITE: "https://ashwove.pages.dev",
					STAGING_PROJECT: project,
					STAGING_AUTH: auth,
					SECOND_REVIEW: alt,
				},
			);
		assert.equal((await call("frequency", origin, origin)).status, 303);
		assert.equal((await call("frequency", origin, "")).status, 403);
		assert.equal((await call("vellum", origin, origin)).status, 403);
		assert.equal(
			(await call("frequency", "https://ashwove.pages.dev", origin)).status,
			403,
		);
	} finally {
		delete globalThis.Netlify;
		for (const k of ["ASHWOVE_SITE", "REVIEW_HASH", "FRAME_KEY"]) {
			if (k in save) process.env[k] = save[k];
			else delete process.env[k];
		}
	}
});
