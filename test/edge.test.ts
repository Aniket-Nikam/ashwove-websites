import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { deliver, endpoint, init } from "../edge/contact.mjs";
import audio from "../edge/audio.mjs";
const body = {
	requestId: crypto.randomUUID(),
	website2: "",
	data: {
		email: "qa@example.com",
		business: "Test",
		country: "India",
		goal: "A clearer site",
		url: "example.com",
	},
	id: "starter",
	extras: [0],
	support: true,
	kept: [0, 2],
};
const env = { SITE: "https://studio.example", MAILBOX: "fictional@gmail.com" };
function fixture() {
	const db = new DatabaseSync(":memory:");
	const sql = {
		exec: (text: string, ...args: any[]) => db.prepare(text).all(...args),
	};
	init(sql);
	let sent = 0;
	const run = (input = body, status = 200) =>
		deliver(
			sql,
			env,
			new Request(env.SITE, {
				method: "POST",
				body: JSON.stringify(input),
				headers: { client: "fixture" },
			}),
			async (url: string, options: any) => {
				if (url.includes("oauth2"))
					return Response.json({ access_token: "mock" });
				sent++;
				const raw = Buffer.from(
					JSON.parse(options.body).raw,
					"base64url",
				).toString();
				const [head, encoded] = raw.split("\r\n\r\n");
				assert.match(head, /To: fictional@gmail.com/);
				const record = JSON.parse(Buffer.from(encoded, "base64").toString());
				assert.equal(record.estimate.once, "$599");
				assert.deepEqual(record.preserve, ["Brand", "Systems"]);
				return Response.json(status === 202 ? {} : { id: "mock-message" }, {
					status,
				});
			},
		);
	return { run, db, count: () => sent };
}
test("Gmail acknowledgement, committed readback and concurrent replay", async () => {
	const { run, db, count } = fixture();
	await Promise.all([run(), run()]);
	const r = await run();
	assert.equal(r.status, 201);
	const row = db.prepare("SELECT receipt,message FROM enquiries").get();
	assert.equal((await r.json()).receipt, row.receipt);
	assert.equal(row.message, "mock-message");
	assert.equal(
		(await run({ ...body, requestId: crypto.randomUUID() })).status,
		201,
	);
	assert.equal(count(), 1);
	assert.equal((await run({ ...body, support: false })).status, 409);
});
test("definite refusal permits retry, ambiguous acknowledgement holds for reconciliation", async () => {
	const { run, count } = fixture();
	assert.equal((await run(body, 429)).status, 503);
	assert.equal((await run()).status, 201);
	const second = { ...body, support: false, requestId: crypto.randomUUID() };
	assert.equal((await run(second, 202)).status, 503);
	assert.equal((await run(second)).status, 503);
	assert.equal(count(), 3);
});
test("spam and rate cap before Gmail, missing configuration fails closed", async () => {
	const { run, count } = fixture();
	for (let i = 0; i < 10; i++)
		assert.equal((await run({ ...body, website2: "spam" })).status, 422);
	assert.equal((await run()).status, 429);
	assert.equal(count(), 0);
	for (const [origin, status] of [
		[env.SITE, 503],
		["https://different.example", 403],
	] as const) {
		const request = new Request(env.SITE, {
			method: "POST",
			headers: { Origin: origin, "Content-Type": "application/json" },
			body: "{}",
		});
		assert.equal((await endpoint(request, env)).status, status);
	}
});
test("recording seek, suffix and unsatisfiable ranges", async () => {
	for (const [range, status, text] of [
		["bytes=1-2", 206, "bc"],
		["bytes=-2", 206, "de"],
		["bytes=6-", 416, ""],
	] as const) {
		const r = await audio.fetch(new Request(env.SITE, { headers: { range } }), {
			ASSETS: { fetch: () => new Response("abcde") },
		});
		assert.equal(r.status, status);
		assert.equal(await r.text(), text);
	}
});
