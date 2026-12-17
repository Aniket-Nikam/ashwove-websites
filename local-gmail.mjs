// Explicit loopback-only delivery mode. Secrets and records stay outside dist.
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { dirname, isAbsolute, join } from "node:path";
import { endpoint, deliver, init } from "./edge/contact.mjs";

export function localGmail(file) {
	if (!file || !isAbsolute(file))
		throw Error("Set ASHWOVE_MAIL_CONFIG to a private absolute path");
	const env = JSON.parse(readFileSync(file, "utf8"));
	if (
		env.MAILBOX !== "ashwovestudio@gmail.com" ||
		!env.CLIENT_ID ||
		!env.CLIENT_SECRET ||
		!env.REFRESH_TOKEN
	)
		throw Error("Incomplete business mailbox configuration");
	env.SITE = "http://127.0.0.1:4330";
	const db = new DatabaseSync(join(dirname(file), "local-gmail.sqlite"));
	db.exec("PRAGMA synchronous=FULL; PRAGMA busy_timeout=3000");
	const sql = { exec: (query, ...args) => db.prepare(query).all(...args) };
	init(sql);
	const purge = () => {
		sql.exec(
			"DELETE FROM enquiries WHERE created<?",
			Date.now() - 30 * 86400000,
		);
		sql.exec("DELETE FROM limits WHERE expires<=?", Date.now());
	};
	purge();
	setInterval(purge, 3600000).unref();
	env.INBOX = {
		idFromName: () => "local",
		get: () => ({
			fetch: (url, options) => deliver(sql, env, new Request(url, options)),
		}),
	};
	return async (req, res) => {
		try {
			const chunks = [];
			let size = 0;
			for await (const chunk of req) {
				size += chunk.length;
				if (size > 16384) {
					res.writeHead(413).end();
					return;
				}
				chunks.push(chunk);
			}
			const result = await endpoint(
				new Request(env.SITE + "/api/enquiry", {
					method: "POST",
					headers: {
						Origin: req.headers.origin || "",
						"Content-Type": req.headers["content-type"] || "",
						"Content-Length": String(size),
						"CF-Connecting-IP": req.socket.remoteAddress,
					},
					body: Buffer.concat(chunks),
				}),
				env,
			);
			res.writeHead(result.status, Object.fromEntries(result.headers));
			res.end(await result.text());
		} catch {
			res
				.writeHead(503, {
					"Content-Type": "application/json",
					"Cache-Control": "no-store",
				})
				.end("{}");
		}
	};
}
