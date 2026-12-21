import { test } from "node:test";
import assert from "node:assert/strict";
import { handle } from "../hosting/enquiry.mjs";
import visit from "../hosting/visit.mjs";
const site = "https://ashwove.example";
const env = {
	ASHWOVE_SITE: site,
	CLIENT_ID: "fixture",
	CLIENT_SECRET: "fixture",
	REFRESH_TOKEN: "fixture",
	UPSTASH_REDIS_REST_TOKEN: "fixture",
	UPSTASH_REDIS_REST_URL: "https://fixture.upstash.io",
	HASH_KEY: crypto.randomUUID(),
};
const data = {
	business: "Sample",
	goal: "A menu",
	country: "India",
	email: "test@example.com",
	url: "example.com",
};
const body = {
	data,
	website2: "",
	id: "starter",
	extras: [],
	support: false,
	kept: [],
	requestId: crypto.randomUUID(),
};
function fixture(fail = false) {
	let sent = 0;
	const rows = new Map();
	const send = async (url: string, init: any) => {
		if (url.includes("oauth2"))
			return Response.json({ access_token: "fixture" });
		if (url.includes("gmail.googleapis.com")) {
			const mail = Buffer.from(
				JSON.parse(init.body).raw,
				"base64url",
			).toString();
			assert.match(mail, /To: ashwovestudio@gmail.com\r\n/);
			sent++;
			if (fail) throw Error("lost acknowledgement");
			return Response.json({ id: "fixture" });
		}
		assert.equal(url, env.UPSTASH_REDIS_REST_URL);
		assert.doesNotMatch(init.body, /test@example.com|192\.0\.2\.1|Sample/);
		const [cmd, key, val, ...args] = JSON.parse(init.body);
		let result = rows.get(key) ?? null;
		if (cmd === "EVAL") {
			const k = args[0];
			result = (rows.get(k) || 0) + 1;
			rows.set(k, result);
		} else if (cmd === "SET") {
			if (!args.includes("NX") || !rows.has(key)) {
				rows.set(key, val);
				if (!args.includes("GET")) result = "OK";
			} else if (!args.includes("GET")) result = null;
		} else assert.equal(cmd, "GET");
		return Response.json({ result });
	};
	const run = (input = body, headers = {}, config = env) =>
		handle(
			new Request(site + "/api/enquiry", {
				method: "POST",
				headers: {
					"content-type": "application/json",
					"x-vercel-forwarded-for": "192.0.2.1",
					origin: site,
					"content-length": "300",
					...headers,
				},
				body: JSON.stringify(input),
			}),
			config,
			send,
		);
	return { run, sent: () => sent };
}
test("Vercel checks origin, transport limits, configuration, spam and rate", async () => {
	const { run, sent } = fixture();
	assert.equal(
		(await run(body, { origin: "https://other.example" })).status,
		403,
	);
	assert.equal((await run(body, { "content-length": "20000" })).status, 413);
	assert.equal((await run(body, {}, { ...env, HASH_KEY: "" })).status, 503);
	for (let i = 0; i < 10; i++)
		assert.equal((await run({ ...body, website2: "robot" })).status, 422);
	assert.equal((await run()).status, 429);
	assert.equal(sent(), 0);
});
test("Concurrent retries share one Gmail dispatch and receipt", async () => {
	const { run, sent } = fixture();
	const replies = await Promise.all([run(), run()]);
	assert.deepEqual(replies.map((r) => r.status).sort(), [201, 202]);
	const confirmed = await replies.find((r) => r.status === 201)!.json();
	assert.deepEqual(await (await run()).json(), confirmed);
	assert.equal(
		(await run({ ...body, data: { ...data, goal: "Another" } })).status,
		409,
	);
	assert.equal(sent(), 1);
});
test("Lost mail acknowledgement never triggers an immediate resend", async () => {
	const { run, sent } = fixture(true);
	assert.equal((await run()).status, 503);
	assert.equal((await run()).status, 202);
	assert.equal(sent(), 1);
});
test("Visit is simulated only on the configured origin", async () => {
	process.env.ASHWOVE_SITE = site;
	const request = (origin: string) =>
		new Request(site + "/api/visit", {
			method: "POST",
			headers: { origin, "content-length": "80" },
			body: new URLSearchParams({
				programme: "Help me choose",
				visit_preference: "A morning visit",
			}),
		});
	assert.equal(
		(await visit.fetch(request("https://other.example"))).status,
		403,
	);
	assert.equal((await visit.fetch(request(site))).status, 200);
});
