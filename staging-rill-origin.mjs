// Temporary QA origin. Never forward WordPress admin, cookies or credentials.
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { timingSafeEqual } from "node:crypto";
const secrets = JSON.parse(
	readFileSync(process.env.ASHWOVE_STAGING_SECRETS, "utf8"),
);
const studio = "https://ashwove-contact-staging.ashwovestudio.workers.dev";
const school = "https://ashwove-rill-staging.ashwovestudio.workers.dev";
const script = readFileSync("public/arrival.js", "utf8");
const allowed =
	/^\/(?:about\/|programmes\/|learning-spaces\/|plan-a-visit\/|privacy\/|sample-visit|ash-arrival\.js|wp-content\/themes\/little-rill\/assets\/(?:garden-scene\.js|site\.css|fonts\/(?:atkinson|fraunces)\.woff2|images\/[\w-]+\.(?:webp|svg|png)))?$/;
createServer(
	{ requestTimeout: 15000, headersTimeout: 10000 },
	async (req, res) => {
		const headers = {
			"Cache-Control": "no-store",
			"X-Robots-Tag": "noindex",
			"X-Content-Type-Options": "nosniff",
		};
		const key = Buffer.from(req.headers["x-ashwove-origin"] || "");
		const expected = Buffer.from(secrets.RILL_ORIGIN_KEY || "");
		if (
			!expected.length ||
			key.length !== expected.length ||
			!timingSafeEqual(key, expected)
		) {
			res.writeHead(401, headers).end("Private staging origin");
			return;
		}
		const url = new URL(req.url, "http://127.0.0.1:4336");
		if (
			!allowed.test(url.pathname) ||
			!["GET", "HEAD", "POST"].includes(req.method) ||
			(req.method === "POST" && url.pathname !== "/sample-visit")
		) {
			res.writeHead(404, headers).end();
			return;
		}
		if (url.pathname === "/ash-arrival.js") {
			res
				.writeHead(200, { ...headers, "Content-Type": "text/javascript" })
				.end(script);
			return;
		}
		try {
			const body = [];
			let size = 0;
			for await (const chunk of req) {
				size += chunk.length;
				if (size > 8192) {
					res.writeHead(413, headers).end();
					return;
				}
				body.push(chunk);
			}
			const incoming = { "User-Agent": req.headers["user-agent"] || "" };
			if (req.method === "POST") {
				if (req.headers.origin !== school) {
					res.writeHead(403, headers).end();
					return;
				}
				incoming.Origin = "http://127.0.0.1:4315";
				incoming["Content-Type"] = req.headers["content-type"] || "";
			}
			const r = await fetch(
				"http://127.0.0.1:4315" + url.pathname + url.search,
				{
					method: req.method,
					headers: incoming,
					body: req.method === "POST" ? Buffer.concat(body) : undefined,
					redirect: "manual",
					signal: AbortSignal.timeout(12000),
				},
			);
			const type = r.headers.get("content-type") || "application/octet-stream";
			headers["Content-Type"] = type;
			headers["Referrer-Policy"] = "strict-origin-when-cross-origin";
			headers["Content-Security-Policy"] =
				"frame-ancestors " + studio + "; object-src 'none'; base-uri 'self'";
			let content = await r.arrayBuffer();
			if (/text\/(html|css)/.test(type)) {
				let text = new TextDecoder().decode(content);
				text = text.replace(
					"<script>" + script + "</script>",
					'<script src="/ash-arrival.js" data-studio="' +
						studio +
						'" data-project="little-rill"></script>',
				);
				text = text
					.replaceAll("http://127.0.0.1:4315", school)
					.replaceAll("http://127.0.0.1:8091", school);
				content = text;
			}
			res
				.writeHead(r.status, headers)
				.end(
					req.method === "HEAD"
						? undefined
						: Buffer.isBuffer(content) || typeof content === "string"
							? content
							: Buffer.from(content),
				);
		} catch {
			res.writeHead(502, headers).end("School preview unavailable");
		}
	},
).listen(4336, "127.0.0.1");
