import { test } from "node:test";
import assert from "node:assert/strict";
import { Readable } from "node:stream";
import { randomUUID } from "node:crypto";
import { openInbox, receive, validate } from "../inbox.mjs";
const origin = "https://example.com";
const data = {
	business: "Example",
	country: "Canada",
	email: "sample@example.com",
	url: "example.com",
	goal: "Book a visit",
};
const input = {
	data,
	id: "starter",
	kept: [0, 2],
	support: true,
	extras: [0, 8],
	website2: "",
	requestId: randomUUID(),
};
function setup() {
	const db = openInbox(":memory:"),
		handle = receive(db, origin);
	const send = async (body: unknown = input, source = origin) => {
		const req = Object.assign(
			Readable.from([
				Buffer.from(typeof body === "string" ? body : JSON.stringify(body)),
			]),
			{
				method: "POST",
				headers: { origin: source, "content-type": "application/json" },
				socket: { remoteAddress: "127.0.0.1" },
			},
		);
		let code = 0,
			result = { receipt: "" };
		await handle(req, {
			writeHead: (n: number) => {
				code = n;
			},
			setHeader: () => {},
			end: (s: string) => {
				result = JSON.parse(s);
			},
		});
		return { code, result };
	};
	return { db, send };
}
test("Required contact, bounded selections, decoy and service scope", () => {
	for (const k of Object.keys(data))
		assert.equal(
			validate({ ...input, data: { ...data, [k]: "   " } }),
			undefined,
		);
	for (const patch of [
		{ id: "constructor" },
		{ extras: [8, 8] },
		{ kept: [3] },
		{ support: "true" },
		{ website2: "bot" },
		{ requestId: "bad" },
		{ data: { ...data, email: "bad" } },
		{ data: { ...data, url: "javascript:bad" } },
		{ data: { ...data, notes: "a".repeat(421) } },
		{ data: { ...data, goal: "line\nbreak" } },
	])
		assert.equal(validate({ ...input, ...patch }), undefined);
	const record = validate({
		...input,
		price: 0,
		data: { ...data, tools: "hidden" },
	});
	assert.equal(record.tools, "");
	assert.equal(record.estimate.once, "$599");
	assert.equal(record.estimate.monthly, "$59/month");
	assert.deepEqual(record.estimate.quote, ["Online shop"]);
});
test("Concurrent retries, lost responses and conflicting requests", async () => {
	const { db, send } = setup();
	const [a, b, c] = await Promise.all([
		send(),
		send(),
		send({ ...input, requestId: randomUUID() }),
	]);
	assert.equal(a.code, 201);
	assert.deepEqual(a, b);
	assert.deepEqual(a, c);
	assert.equal(db.prepare("SELECT count(*) n FROM enquiries").get().n, 1);
	assert.equal((await send({ ...input, id: "pro" })).code, 409);
	assert.equal(JSON.stringify(a.result).includes(data.email), false);
	db.close();
	assert.equal((await send()).code, 503);
});
test("Wrong origin, malformed or oversized input, validation and throttling", async () => {
	const { db, send } = setup();
	assert.equal((await send(input, "https://other.example.com")).code, 403);
	assert.equal((await send("{")).code, 400);
	assert.equal((await send("x".repeat(16385))).code, 413);
	for (let i = 0; i < 8; i++) assert.equal((await send({})).code, 422);
	assert.equal((await send()).code, 429);
	assert.equal(db.prepare("SELECT count(*) n FROM enquiries").get().n, 0);
	db.close();
});
