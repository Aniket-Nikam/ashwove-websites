import { validate } from "../validation.mjs";

const response = (code, body = {}) =>
	Response.json(body, {
		status: code,
		headers: {
			"Cache-Control": "no-store",
			"X-Content-Type-Options": "nosniff",
			"Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
			...(code === 429 ? { "Retry-After": "600" } : {}),
		},
	});
const digest = async (value) =>
	Array.from(
		new Uint8Array(
			await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)),
		),
		(v) => v.toString(16).padStart(2, "0"),
	).join("");
export async function endpoint(request, env) {
	try {
		if (request.method !== "POST") return response(405);
		if (
			!env.SITE ||
			request.headers.get("Origin") !== env.SITE ||
			request.headers.get("Content-Type")?.split(";")[0] !== "application/json"
		)
			return response(403);
		const ip = request.headers.get("CF-Connecting-IP");
		if (
			!ip ||
			!env.CLIENT_ID ||
			!env.CLIENT_SECRET ||
			!env.REFRESH_TOKEN ||
			!/^[a-z0-9.]+@gmail\.com$/i.test(env.MAILBOX)
		)
			return response(503);
		const size = request.headers.get("Content-Length");
		if (!size || Number(size) > 16384) return response(413);
		const bytes = await request.arrayBuffer();
		if (bytes.byteLength > 16384) return response(413);
		const stub = env.INBOX.get(env.INBOX.idFromName("studio"));
		return await stub.fetch("https://internal/", {
			method: "POST",
			headers: { client: await digest(ip) },
			body: bytes,
		});
	} catch {
		return response(503);
	}
}

export async function token(env, send) {
	const res = await send("https://oauth2.googleapis.com/token", {
		method: "POST",
		redirect: "error",
		signal: AbortSignal.timeout(4000),
		body: new URLSearchParams({
			client_id: env.CLIENT_ID,
			client_secret: env.CLIENT_SECRET,
			refresh_token: env.REFRESH_TOKEN,
			grant_type: "refresh_token",
		}),
	});
	if (!res.ok) throw Error();
	const { access_token } = await res.json();
	if (!access_token) throw Error();
	return access_token;
}

export async function deliver(sql, env, request, send = fetch) {
	const now = Date.now();
	const client = request.headers.get("client");
	const [rate] = sql.exec(
		"INSERT INTO limits VALUES(?,?,1) ON CONFLICT(client) DO UPDATE SET hits=CASE WHEN expires<=? THEN 1 ELSE hits+1 END, expires=CASE WHEN expires<=? THEN excluded.expires ELSE expires END RETURNING hits",
		client,
		now + 600000,
		now,
		now,
	);
	if (rate.hits > 10) return response(429);
	let input;
	try {
		input = await request.json();
	} catch {
		return response(400);
	}
	const brief = validate(input);
	if (!brief) return response(422);
	const payload = JSON.stringify(brief),
		hash = await digest(payload);
	const [existing] = sql.exec(
		"SELECT * FROM enquiries WHERE request=?",
		input.requestId,
	);
	if (existing && existing.hash !== hash) return response(409);
	let row =
		existing ||
		[
			...sql.exec(
				"SELECT * FROM enquiries WHERE hash=? AND created>=? LIMIT 1",
				hash,
				now - 600000,
			),
		][0];
	const accepted = () =>
		response(201, { accepted: true, receipt: row.receipt });
	if (row?.message) return accepted();
	if (row?.state === "sending") return response(503);
	if (!row) {
		const [count] = sql.exec(
			"SELECT count(*) AS n FROM enquiries WHERE created>=?",
			now - 86400000,
		);
		if (count.n >= 80) return response(503);
		row = { receipt: crypto.randomUUID() };
		sql.exec(
			"INSERT INTO enquiries VALUES(?,?,?,?,?,'pending',NULL)",
			row.receipt,
			input.requestId,
			hash,
			now,
			payload,
		);
	}
	const access = await token(env, send);
	// Atomic claim after the network wait. A lost Gmail acknowledgement needs
	// manual reconciliation by reference, never a blind second send.
	if (
		![
			...sql.exec(
				"UPDATE enquiries SET state='sending' WHERE receipt=? AND state='pending' RETURNING receipt",
				row.receipt,
			),
		].length
	)
		return response(503);
	const result = await sendBrief(brief, row.receipt, env.MAILBOX, access, send);
	if (!result.ok) {
		if ([400, 401, 403, 429].includes(result.status))
			sql.exec(
				"UPDATE enquiries SET state='pending' WHERE receipt=?",
				row.receipt,
			);
		return response(503);
	}
	const { id } = await result.json();
	if (typeof id !== "string" || !id) return response(503);
	sql.exec(
		"UPDATE enquiries SET state='sent',message=? WHERE receipt=?",
		id,
		row.receipt,
	);
	return accepted();
}

export async function sendBrief(brief, receipt, mailbox, access, send) {
	const content = btoa(
		String.fromCharCode(
			...new TextEncoder().encode(JSON.stringify(brief, null, 2)),
		),
	)
		.match(/.{1,76}/g)
		.join("\r\n");
	const raw = btoa(
		[
			"From: " + mailbox,
			"To: " + mailbox,
			"Subject: Ashwove enquiry " + receipt,
			"MIME-Version: 1.0",
			"Content-Type: text/plain; charset=UTF-8",
			"Content-Transfer-Encoding: base64",
			"",
			content,
		].join("\r\n"),
	)
		.replaceAll("+", "-")
		.replaceAll("/", "_")
		.replace(/=+$/, "");
	return send("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
		method: "POST",
		redirect: "error",
		signal: AbortSignal.timeout(5000),
		headers: {
			Authorization: "Bearer " + access,
			"Content-Type": "application/json",
		},
		body: JSON.stringify({ raw }),
	});
}

export function init(sql) {
	sql.exec(
		"CREATE TABLE IF NOT EXISTS limits(client TEXT PRIMARY KEY,expires INTEGER,hits INTEGER)",
	);
	sql.exec(
		"CREATE TABLE IF NOT EXISTS enquiries(receipt TEXT PRIMARY KEY, request TEXT UNIQUE, hash TEXT, created INTEGER, payload TEXT, state TEXT, message TEXT)",
	);
	sql.exec("CREATE INDEX IF NOT EXISTS created_time ON enquiries(created)");
	sql.exec("CREATE INDEX IF NOT EXISTS by_hash ON enquiries(hash)");
}
export class Inbox {
	constructor(ctx, env) {
		this.store = ctx.storage;
		this.env = env;
		init(this.store.sql);
	}
	async fetch(request) {
		try {
			if (!(await this.store.getAlarm()))
				await this.store.setAlarm(Date.now() + 3600000);
			return await deliver(this.store.sql, this.env, request);
		} catch {
			return response(503);
		}
	}
	async alarm() {
		const now = Date.now();
		this.store.sql.exec("DELETE FROM limits WHERE expires<=?", now);
		this.store.sql.exec(
			"DELETE FROM enquiries WHERE created<?",
			now - 30 * 86400000,
		);
		if (
			[...this.store.sql.exec("SELECT 1 FROM enquiries LIMIT 1")].length ||
			[...this.store.sql.exec("SELECT 1 FROM limits LIMIT 1")].length
		)
			await this.store.setAlarm(now + 3600000);
	}
}
export default {
	async fetch(request, env) {
		if (new URL(request.url).pathname === "/api/enquiry")
			return endpoint(request, env);
		const page = await env.ASSETS.fetch(new URL("/404", request.url));
		return new Response(page.body, { status: 404, headers: page.headers });
	},
};
