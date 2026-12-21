import { createHmac, randomUUID } from "node:crypto";
import { isIP } from "node:net";
import { token, sendBrief } from "../edge/contact.mjs";
import { validate } from "../validation.mjs";

const reply = (status, receipt) =>
	Response.json(receipt ? { accepted: true, receipt } : {}, {
		status,
		headers: {
			"Cache-Control": "no-store",
			"X-Content-Type-Options": "nosniff",
			...(status === 429 ? { "Retry-After": "600" } : {}),
		},
	});
export async function handle(request, env, send = fetch) {
	try {
		const h = request.headers;
		if (request.method !== "POST") return reply(405);
		if (
			!env.ASHWOVE_SITE ||
			new URL(request.url).origin !== env.ASHWOVE_SITE ||
			h.get("origin") !== env.ASHWOVE_SITE ||
			h.get("content-type")?.split(";")[0] !== "application/json"
		)
			return reply(403);
		const ip = h.get("x-vercel-forwarded-for");
		if (
			!ip ||
			!isIP(ip) ||
			!env.CLIENT_ID ||
			!env.CLIENT_SECRET ||
			!env.REFRESH_TOKEN ||
			!env.UPSTASH_REDIS_REST_TOKEN ||
			!/^https:\/\/[a-z0-9-]+\.upstash\.io$/.test(env.UPSTASH_REDIS_REST_URL) ||
			!(env.HASH_KEY?.length >= 32)
		)
			return reply(503);
		if (!(Number(h.get("content-length") || Infinity) <= 16384))
			return reply(413);
		const bytes = await request.arrayBuffer();
		if (bytes.byteLength > 16384) return reply(413);
		const hash = (value) =>
			createHmac("sha256", env.HASH_KEY).update(value).digest("hex");
		async function db(...args) {
			const res = await send(env.UPSTASH_REDIS_REST_URL, {
				method: "POST",
				redirect: "error",
				signal: AbortSignal.timeout(2000),
				headers: {
					Authorization: "Bearer " + env.UPSTASH_REDIS_REST_TOKEN,
					"Content-Type": "application/json",
				},
				body: JSON.stringify(args),
			});
			if (!res.ok) throw Error();
			const row = await res.json();
			if (row.error || row.result === undefined) throw Error();
			return row.result;
		}
		const count = (key, ttl) =>
			db(
				"EVAL",
				"local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],ARGV[1]) end; return n",
				1,
				key,
				ttl,
			);
		if ((await count("ip:" + hash(ip), 600)) > 10) return reply(429);
		let input;
		try {
			input = JSON.parse(new TextDecoder().decode(bytes));
		} catch {
			return reply(400);
		}
		const brief = validate(input);
		if (!brief) return reply(422);
		const digest = hash(JSON.stringify(brief)),
			id = "request:" + input.requestId;
		const prior = await db("SET", id, digest, "NX", "GET", "EX", 86400);
		if (prior && prior !== digest) return reply(409);
		const key = "brief:" + digest;
		const previous = await db("GET", key);
		if (previous)
			return previous === "sending" ? reply(202) : reply(201, previous);
		if ((await count("daily", 86400)) > 80) return reply(503);
		const access = await token(env, send);
		if ((await db("SET", key, "sending", "NX", "EX", 86400)) !== "OK")
			return reply(202);
		const receipt = randomUUID();
		const result = await sendBrief(
			brief,
			receipt,
			"ashwovestudio@gmail.com",
			access,
			send,
		);
		if (!result.ok) {
			if ([400, 401, 403, 429].includes(result.status)) await db("DEL", key);
			return reply(503);
		}
		const msg = await result.json();
		if (typeof msg.id !== "string" || !msg.id) return reply(202);
		if ((await db("SET", key, receipt, "EX", 86400)) !== "OK")
			return reply(202);
		return reply(201, receipt);
	} catch {
		return reply(503);
	}
}
export default { fetch: (request) => handle(request, process.env) };
