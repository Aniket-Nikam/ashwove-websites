import { test } from "node:test";
import assert from "node:assert/strict";
import pages from "../edge/pages-entry.mjs";
import { simulate } from "../edge/demo-visit.mjs";
import staging from "../edge/private-staging.mjs";
const SITE = "https://ashwove.pages.dev";
test("Pages preserves request origin, rejects aliases, and routes only production enquiries to the backend", async () => {
	const ASSETS = { fetch: () => new Response("asset") };
	const ENQUIRIES = {
		fetch: async (request) =>
			new Response(request.headers.get("origin") || "protected"),
	};
	const publicEnv = { ASSETS, ENQUIRIES, REVIEW: "no" };
	const check = (p, e) => pages.fetch(new Request(SITE + p), e);
	assert.equal(await (await check("/", publicEnv)).text(), "asset");
	assert.equal(
		await (await check("/", { ...publicEnv, REVIEW: "yes" })).text(),
		"protected",
	);
	assert.equal((await check("/", { REVIEW: "yes" })).status, 503);
	assert.equal(
		(
			await pages.fetch(
				new Request("https://hash.ashwove.pages.dev/"),
				publicEnv,
			)
		).status,
		404,
	);
	assert.equal(
		await (
			await pages.fetch(
				new Request(SITE + "/api/enquiry", {
					method: "POST",
					headers: { Origin: SITE },
				}),
				publicEnv,
			)
		).text(),
		SITE,
	);
});
test("school comparison rejects invalid presets and clearly simulates valid choices", async () => {
	const origin = "https://ashwove-rill-compare.ashwovestudio.workers.dev";
	const call = (programme, source = origin) => {
		const body = new URLSearchParams({
			programme,
			visit_preference: "A morning visit",
		});
		return simulate(
			new Request(origin + "/sample-visit", {
				method: "POST",
				headers: {
					origin: source,
					"content-length": String(body.toString().length),
				},
				body,
			}),
			{ PROGRAMMES: '["Help me choose"]' },
		);
	};
	assert.equal((await call("unknown")).status, 422);
	assert.equal(
		(await call("Help me choose", "https://example.org")).status,
		403,
	);
	const r = await call("Help me choose");
	assert.equal(r.status, 200);
	assert.match((await r.json()).message, /no receipt saved/);
});
test("comparison and legacy preview authorizations stay separate", async () => {
	const auth = "Basic " + btoa("tester:" + "x".repeat(48));
	const env = { SITE, STAGING_AUTH: auth };
	const r = await staging.fetch(
		new Request(SITE + "/_preview/little-rill", {
			headers: {
				authorization: auth,
				"sec-fetch-dest": "iframe",
				"sec-fetch-site": "same-origin",
			},
		}),
		env,
	);
	const html = await r.text();
	assert.match(html, /ashwove-rill-compare\./);
	const frame = (site) =>
		staging.fetch(
			new Request(SITE + "/_preview/little-rill", {
				headers: {
					authorization: auth,
					"sec-fetch-dest": "empty",
					"sec-fetch-site": site,
					"X-Ashwove-Preview": "frame",
				},
			}),
			env,
		);
	assert.equal((await frame("cross-site")).status, 403);
	const ticket = await frame("same-origin");
	assert.equal(ticket.headers.get("Cache-Control"), "no-store");
	const { proof } = await ticket.json();
	assert.ok(proof);
	const old = "https://ashwove-contact-staging.ashwovestudio.workers.dev";
	const submit = (site) =>
		staging.fetch(
			new Request(
				"https://ashwove-rill-" +
					(site === SITE ? "compare" : "staging") +
					".ashwovestudio.workers.dev/_session",
				{
					method: "POST",
					body: "proof=" + proof,
					headers: {
						origin: site,
						"sec-fetch-dest": "iframe",
						"content-length": String(proof.length + 6),
					},
				},
			),
			{ ...env, SITE: site, STAGING_PROJECT: "little-rill" },
		);
	assert.equal((await submit(old)).status, 403);
	assert.equal((await submit(SITE)).status, 303);
});
