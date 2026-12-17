import { test } from "node:test";
import assert from "node:assert/strict";
import staging from "../edge/private-staging.mjs";
test("private staging blocks pages, assets and API before any backing service", async () => {
	let hits = 0;
	const env = {
		STAGING_AUTH: "Basic " + btoa("founder:" + "a".repeat(48)),
		ASSETS: {
			fetch: () => {
				hits++;
				return new Response("private");
			},
		},
	};
	for (const path of ["/", "/assets/main.js", "/api/enquiry"]) {
		for (const authorization of ["", "Basic wrong"]) {
			const r = await staging.fetch(
				new Request("https://private.example" + path, {
					headers: { authorization },
				}),
				env,
			);
			assert.equal(r.status, 401);
			assert.equal(r.headers.get("cache-control"), "no-store");
		}
	}
	assert.equal(hits, 0);
	const r = await staging.fetch(
		new Request("https://private.example/", {
			headers: { Authorization: env.STAGING_AUTH },
		}),
		env,
	);
	assert.equal(await r.text(), "private");
	assert.equal(r.headers.get("x-robots-tag"), "noindex");
	assert.equal(hits, 1);
	assert.equal(
		(
			await staging.fetch(new Request("https://private.example/"), {
				...env,
				STAGING_AUTH: "",
			})
		).status,
		401,
	);
});
