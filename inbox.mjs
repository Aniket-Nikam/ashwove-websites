import { DatabaseSync } from "node:sqlite";
import { createHash, randomUUID } from "node:crypto";
import { mkdirSync, chmodSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { calculate, offers, features } from "./src/catalog.ts";

const fields = [
	"business",
	"country",
	"name",
	"email",
	"url",
	"goal",
	"tools",
	"notes",
	"time",
	"budget",
];
const required = ["business", "country", "email", "url", "goal"];
const clean = (s) =>
	typeof s === "string" && s.length <= 420 && !/[\p{Cc}\p{Cf}]/u.test(s);
const indices = (a, n) =>
	Array.isArray(a) &&
	a.length <= n &&
	new Set(a).size === a.length &&
	a.every((x) => Number.isInteger(x) && x >= 0 && x < n);
export function validate(input) {
	if (!input || typeof input !== "object" || Array.isArray(input)) return;
	const { data, id, extras, support, kept, website2, requestId } = input;
	if (
		!data ||
		typeof data !== "object" ||
		Array.isArray(data) ||
		Object.keys(data).some((k) => !fields.includes(k) || !clean(data[k])) ||
		!required.every((k) => data[k]?.trim()) ||
		website2 !== "" ||
		typeof requestId !== "string" ||
		!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(
			requestId,
		) ||
		typeof id !== "string" ||
		(id !== "" && !Object.hasOwn(offers, id)) ||
		typeof support !== "boolean" ||
		!indices(kept, 3) ||
		!indices(extras, features.length)
	)
		return;
	const body = Object.fromEntries(
		fields.map((k) => [k, data[k]?.trim() || ""]),
	);
	if (
		body.email.length > 254 ||
		!/^[^\s@<>]+@[^\s@<>]+\.[a-z]{2,}$/i.test(body.email) ||
		!/^(https?:\/\/)?[a-z0-9.-]+\.[a-z]{2,}(\/[^\s]*)?$/i.test(body.url)
	)
		return;
	try {
		const u = new URL(
			/^https?:/i.test(body.url) ? body.url : "https://" + body.url,
		);
		if (u.hostname.includes("..") || u.hostname.startsWith(".")) return;
	} catch {
		return;
	}
	if (
		![
			"",
			"Not sure yet",
			"Under $500",
			"$500–999",
			"$1,000–1,499",
			"$1,500+",
		].includes(body.budget) ||
		!["", "Not sure yet", "Within a month", "1–3 months", "Flexible"].includes(
			body.time,
		)
	)
		return;
	if (
		!(
			id === "pro" ||
			id === "advanced" ||
			extras.some((n) => [1, 4, 7].includes(n))
		)
	)
		body.tools = "";
	const estimate = calculate(
		id || "repair",
		extras,
		support,
		!!(body.notes || body.tools),
	);
	if (!id) estimate.once = "To confirm";
	if (body.notes) estimate.quote.push("Additional requests");
	if (body.tools) estimate.quote.push("Provider compatibility review");
	return {
		...body,
		service: offers[id]?.name || "Website redesign · scope to confirm",
		preserve: kept.map((i) => ["Brand", "Content", "Systems"][i]),
		requirements: extras.map((i) => features[i]),
		estimate,
	};
}
export function inboxPath() {
	return join(
		process.env.ASHWOVE_INBOX_DIR ||
			join(process.env.LOCALAPPDATA || homedir(), "Ashwove Studio", "Private"),
		"enquiries.sqlite",
	);
}
export function openInbox(file = inboxPath()) {
	if (file !== ":memory:")
		mkdirSync(resolve(file, ".."), { recursive: true, mode: 0o700 });
	const db = new DatabaseSync(file);
	if (file !== ":memory:" && process.platform !== "win32")
		chmodSync(file, 0o600);
	db.exec(
		"PRAGMA busy_timeout=3000; PRAGMA secure_delete=ON; PRAGMA synchronous=FULL; CREATE TABLE IF NOT EXISTS enquiries (receipt TEXT PRIMARY KEY, request TEXT UNIQUE NOT NULL, created INTEGER NOT NULL, payload TEXT NOT NULL) STRICT; CREATE INDEX IF NOT EXISTS by_time ON enquiries(created)",
	);
	const purge = () =>
		db
			.prepare("DELETE FROM enquiries WHERE created < ?")
			.run(Date.now() - 30 * 86400000);
	purge();
	const timer = setInterval(() => {
		if (!db.isOpen) clearInterval(timer);
		else
			try {
				purge();
			} catch {
				console.error("Inbox maintenance failed");
			}
	}, 3600000);
	timer.unref();

	return db;
}
export function receive(db, origin) {
	if (
		new URL(origin).origin !== origin ||
		(!origin.startsWith("https://") &&
			!/^http:\/\/127\.0\.0\.1:\d+$/.test(origin))
	)
		throw Error("Expected HTTPS or a loopback preview");
	const buckets = new Map();
	const interval = 600000;
	return async (req, res, clientAddress = req.socket.remoteAddress) => {
		const reply = (code, body = {}) => {
			res.writeHead(code, {
				"Content-Type": "application/json",
				"Cache-Control": "no-store",
				"X-Content-Type-Options": "nosniff",
			});
			res.end(JSON.stringify(body));
		};
		if (req.method !== "POST") return reply(405);
		if (
			req.headers.origin !== origin ||
			req.headers["content-type"]?.split(";")[0] !== "application/json"
		)
			return reply(403);
		const now = Date.now();
		const key = createHash("sha256")
			.update(clientAddress || "unknown")
			.digest("hex");
		for (const [k, v] of buckets) if (v.until <= now) buckets.delete(k);
		const bucket = buckets.get(key) || { count: 0, until: now + interval };
		if (buckets.size >= 4096 && !buckets.has(key)) return reply(429);
		buckets.set(key, bucket);
		if (++bucket.count > 10) {
			res.setHeader("Retry-After", Math.ceil((bucket.until - now) / 1000));
			return reply(429);
		}
		let input;
		try {
			const chunks = [];
			let size = 0;
			for await (const chunk of req) {
				size += chunk.length;
				if (size > 16384) return reply(413);
				chunks.push(chunk);
			}
			input = JSON.parse(Buffer.concat(chunks).toString("utf8"));
		} catch {
			return reply(400);
		}
		const record = validate(input);
		if (!record) return reply(422);
		const payload = JSON.stringify(record);
		try {
			db.exec("BEGIN IMMEDIATE");
			let row = db
				.prepare("SELECT receipt,payload FROM enquiries WHERE request=?")
				.get(input.requestId);
			if (row && row.payload !== payload) {
				db.exec("ROLLBACK");
				return reply(409);
			}
			if (!row)
				row = db
					.prepare(
						"SELECT receipt FROM enquiries WHERE created>=? AND payload=?",
					)
					.get(now - interval, payload);
			if (!row) {
				const receipt = randomUUID();
				db.prepare("INSERT INTO enquiries VALUES(?,?,?,?)").run(
					receipt,
					input.requestId,
					now,
					payload,
				);
				row = db
					.prepare("SELECT receipt FROM enquiries WHERE receipt=?")
					.get(receipt);
			}
			db.exec("COMMIT");
			return reply(201, { accepted: true, receipt: row.receipt });
		} catch {
			try {
				if (db.isOpen && db.isTransaction) db.exec("ROLLBACK");
			} catch {
				console.error("Inbox rollback failed");
			}
			return reply(503);
		}
	};
}
if (
	process.argv[1] &&
	import.meta.url === pathToFileURL(process.argv[1]).href
) {
	const db = openInbox();
	const ref = process.argv[2];
	if (ref) {
		const row = db
			.prepare("SELECT payload FROM enquiries WHERE receipt=?")
			.get(ref);
		if (row) console.log(JSON.stringify(JSON.parse(row.payload), null, 2));
		else {
			console.error("Unknown reference");
			process.exitCode = 1;
		}
	} else
		for (const row of db
			.prepare("SELECT receipt,created FROM enquiries ORDER BY created DESC")
			.all())
			console.log(new Date(row.created).toISOString(), row.receipt);
	db.close();
}
