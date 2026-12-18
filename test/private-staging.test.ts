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
test("only authenticated studio frames can open scoped private project sessions", async () => {
	const SITE = "https://ashwove-contact-staging.ashwovestudio.workers.dev";
	const host = SITE.replace("-contact-", "-frequency-");
	const env = {
		SITE,
		STAGING_AUTH: "Basic " + btoa("tester:" + "x".repeat(48)),
		ASSETS: { fetch: () => new Response("ok") },
	};
	const project = { ...env, STAGING_PROJECT: "frequency" };
	const headers = {
		"sec-fetch-site": "same-origin",
		"sec-fetch-dest": "iframe",
	};
	const start = (authorization) =>
		staging.fetch(
			new Request(SITE + "/_preview/frequency", {
				headers: { ...headers, authorization },
			}),
			env,
		);
	assert.equal((await start("")).status, 401);
	const html = await (await start(env.STAGING_AUTH)).text();
	const proof = html.match(/value="([^"]+)"/)?.[1];
	assert.ok(proof);
	const post = (value, origin = SITE, cookie = "") =>
		staging.fetch(
			new Request(host + "/_session", {
				method: "POST",
				headers: {
					...headers,
					cookie,
					origin,
					"content-length": String(value.length + 6),
				},
				body: "proof=" + value,
			}),
			project,
		);
	assert.equal((await post(proof, "https://other.example")).status, 403);
	assert.equal((await post(proof + "a")).status, 403);
	const result = await post(proof);
	assert.equal(result.status, 303);
	const value = result.headers.get("set-cookie");
	assert.ok(value);
	assert.match(value, /Secure; HttpOnly; SameSite=None; Partitioned/);
	const cookie = value.split(";")[0];
	assert.equal(
		(await post(proof, SITE, cookie)).headers.has("set-cookie"),
		false,
	);
	const read = (url, backend) =>
		staging.fetch(new Request(url, { headers: { cookie } }), backend);
	assert.equal((await read(host, project)).status, 200);
	const artwork = {
		...project,
		ASSETS: {
			fetch: () =>
				new Response("art", { headers: { "Content-Type": "image/webp" } }),
		},
	};
	const image = await read(host + "/cover.webp", artwork);
	assert.equal(
		image.headers.get("cache-control"),
		"private, max-age=120, must-revalidate",
	);
	assert.equal(image.headers.get("vary"), "Cookie, Authorization");
	assert.equal(
		(await read(host, project)).headers.get("cache-control"),
		"no-store",
	);
	assert.equal(
		(await staging.fetch(new Request(host + "/cover.webp"), artwork)).status,
		401,
	);
	assert.equal(
		(
			await staging.fetch(
				new Request(host + "/cover.webp", {
					headers: { authorization: env.STAGING_AUTH },
				}),
				artwork,
			)
		).headers.get("cache-control"),
		"no-store",
	);
	assert.equal((await read(SITE, env)).status, 401);
	assert.equal(
		(
			await read(host.replace("frequency", "vellum"), {
				...env,
				STAGING_PROJECT: "vellum",
			})
		).status,
		401,
	);
	assert.equal((await read(host + "/_origin/connect", project)).status, 401);
});
