// Local-only review host. Standalones keep separate origins and their own routing.
import { createServer, request } from "node:http";
import { createReadStream, statSync, readFileSync } from "node:fs";
import { extname, resolve, join } from "node:path";
import { homedir } from "node:os";
import { spawn } from "node:child_process";
import { openInbox, receive } from "./inbox.mjs";
import { localGmail } from "./local-gmail.mjs";
const adaptersOnly = process.argv.includes("--adapters-only");
const submit =
	adaptersOnly || process.argv.includes("--night-rill")
		? null
		: process.argv.includes("--gmail")
			? localGmail(process.env.ASHWOVE_MAIL_CONFIG)
			: receive(openInbox(), "http://127.0.0.1:4330");
const arrival = () =>
	"<script>" + readFileSync("public/arrival.js", "utf8") + "</script>";
const f =
	process.env.FREQUENCY_DIR ||
	join(
		homedir(),
		".codex/worktrees/frequency/ashwove-websites/apps/frequency-audio",
	);
const l =
	process.env.RILL_IMAGES ||
	"../ashwove-websites/apps/little-rill/theme/little-rill/assets/images";
const v = process.env.VELLUM_DIST || "../vellum/dist";
const shellOnly = process.argv.includes("--shell-only");
const rillOnly = process.argv.includes("--night-rill");
if (!rillOnly && !shellOnly) {
	const child = spawn(process.execPath, ["server.cjs", "4311"], {
		cwd: f,
		stdio: "inherit",
		windowsHide: true,
	});
	child.on("error", () => console.warn("Check FREQUENCY_DIR"));
	process.on("exit", () => child.kill());
}
const mime = {
	".css": "text/css",
	".js": "text/javascript",
	".svg": "image/svg+xml",
	".webp": "image/webp",
	".woff2": "font/woff2",
	".woff": "font/woff",
	".txt": "text/plain",
	".html": "text/html",
	".ico": "image/x-icon",
	".jpg": "image/jpeg",
	".png": "image/png",
	".webmanifest": "application/manifest+json",
};
for (const [port, root] of rillOnly
	? []
	: [
			...(adaptersOnly ? [] : [[4330, "dist"]]),
			...(shellOnly ? [] : [[4312, v]]),
		]) {
	createServer(async (req, res) => {
		const path = req.url.split("?")[0];
		res.setHeader("X-Content-Type-Options", "nosniff");
		res.setHeader("X-Robots-Tag", "noindex");
		res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
		if (port === 4330) {
			res.setHeader(
				"Permissions-Policy",
				"camera=(), microphone=(), geolocation=()",
			);
			res.setHeader(
				"Content-Security-Policy",
				"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-src http://127.0.0.1:4313 http://127.0.0.1:4312 http://127.0.0.1:4315; frame-ancestors 'none'; object-src 'none'; base-uri 'none'; form-action 'none'",
			);
		}
		if (port === 4330 && path === "/" && req.method === "POST")
			return submit(req, res);
		if (!["GET", "HEAD"].includes(req.method)) return res.writeHead(405).end();
		function fail() {
			res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
			res.end(
				port === 4330 ? readFileSync("public/404.html") : "Preview unavailable",
			);
		}
		if (!/^\/[a-zA-Z0-9/_.-]*$/.test(path) || path.includes(".."))
			return fail();
		if (port === 4330 && /^\/ready\/[012]$/.test(path)) {
			try {
				const r = await fetch(
					"http://127.0.0.1:" + ["4313", "4312", "4314"][+path.at(-1)] + "/",
					{ method: "GET", signal: AbortSignal.timeout(4000) },
				);
				await r.body?.cancel();
				if (!r.ok) return fail();
				res.end("ok");
			} catch {
				fail();
			}
			return;
		}
		if (
			port === 4330 &&
			!extname(path) &&
			!/^\/(?:work\/(frequency|vellum|little-rill))?$/.test(path)
		)
			return fail();
		const img =
			port === 4330 && path.match(/^\/art\/([fvl])\/([a-z0-9-]+\.webp)$/);
		if (
			img &&
			!/^(f\/(f01|print[012])|v\/(13020889|15491629)|l\/(garden-desktop|stories|paper-bird|paper-boat))\.webp$/.test(
				img[1] + "/" + img[2],
			)
		)
			return fail();
		const file = img
			? resolve({ f, v, l }[img[1]], img[2])
			: resolve(root, extname(path) ? path.slice(1) : "index.html");
		const stat = statSync(file, { throwIfNoEntry: false });
		if (!stat?.isFile()) return fail();
		// Use Vellum's built-in non-snapshot route path in nested Chromium.
		// Its native shared transition can crash an embedded renderer on appointment entry.
		if (port === 4312 && extname(file) === ".html") {
			const html = readFileSync(file, "utf8").replace(
				"<head>",
				"<head>" +
					arrival() +
					"<script>if(window.top!==window && /Chrom(e|ium)/.test(navigator.userAgent)) document.startViewTransition=undefined</script>",
			);
			res.writeHead(200, {
				"Content-Type": "text/html; charset=utf-8",
				"X-Robots-Tag": "noindex",
			});
			res.end(html);
			return;
		}
		res.writeHead(200, {
			"Content-Type": mime[extname(file)] || "application/octet-stream",
			"Content-Length": stat.size,
			"X-Robots-Tag": "noindex",
		});
		createReadStream(file)
			.on("error", () => res.destroy())
			.pipe(res);
	}).listen(port, "127.0.0.1");
}
console.log("Review http://127.0.0.1:4330");

// Local document adapters for nested Chromium. Native links, CMS rendering,
// ordinary scripts, range requests and media remain on the original applications.
for (const [port, upstream] of shellOnly
	? []
	: rillOnly
		? [[4315, 8091]]
		: [
				[4315, 8091],
				[4313, 4311],
				[4314, 8091],
			]) {
	createServer(async (req, res) => {
		const origin = "http://127.0.0.1:" + upstream;
		const path = req.url.split("?")[0];
		const school = upstream === 8091;
		const assets = "/wp-content/themes/little-rill/assets/";
		if (school && path === "/sample-visit" && req.method === "POST") {
			// Relay only the existing preset-only WordPress demo. Never forward a cookie or a free-text field.
			if (
				req.headers.origin !== "http://127.0.0.1:" + port ||
				!(Number(req.headers["content-length"]) <= 8192)
			)
				return res.writeHead(403).end();
			try {
				const form = await new Response(req, {
					headers: { "content-type": req.headers["content-type"] },
				}).formData();
				const requestId = form.get("request_id");
				if (
					form.get("website") ||
					typeof requestId !== "string" ||
					!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(requestId)
				) {
					res.writeHead(422, { "content-type": "application/json" });
					res.end(JSON.stringify({ ok: false, message: "Reload the sample form and try again." }));
					return;
				}
				const body = new URLSearchParams({
					action: "little_rill_visit",
					little_rill_visit: "1",
					request_id: requestId,
				});
				for (const k of ["_wpnonce", "programme", "visit_preference"])
					body.set(k, String(form.get(k) || ""));
				const response = await fetch(origin + "/wp-admin/admin-ajax.php", {
					method: "POST",
					body,
					signal: AbortSignal.timeout(5000),
				});
				const result = await response.json();
				res.writeHead(response.status, { "content-type": "application/json" });
				res.end(JSON.stringify(result));
			} catch {
				res.writeHead(502).end();
			}
			return;
		}
		const theme =
			school &&
			path.startsWith(assets) &&
			/^(garden-scene\.js|site\.css|fonts\/(atkinson|fraunces)\.woff2|images\/[\w-]+\.(webp|svg|png))$/.test(
				path.slice(assets.length),
			);
		const allowed = school
			? /^\/(?:about\/|programmes\/|learning-spaces\/|plan-a-visit\/|privacy\/)?$/
			: /^\/[a-zA-Z0-9_.-]*$/;
		if (
			(!theme && !allowed.test(path)) ||
			path.includes("..") ||
			!["GET", "HEAD"].includes(req.method)
		)
			return res.writeHead(404).end();
		const fail = () => {
			if (!res.headersSent) res.writeHead(502);
			res.end();
		};
		const remote = request(
			{
				hostname: "127.0.0.1",
				port: upstream,
				path: req.url,
				method: req.method,
				headers: req.headers.range ? { range: req.headers.range } : {},
			},
			(r) => {
				const mime = r.headers["content-type"] || "";
				const headers = { "content-type": mime, "x-robots-tag": "noindex" };
				for (const k of ["content-range", "accept-ranges"])
					if (r.headers[k]) headers[k] = r.headers[k];
				if (!/text\/(html|css)/.test(mime)) {
					if (r.headers["content-length"])
						headers["content-length"] = r.headers["content-length"];
					res.writeHead(r.statusCode, headers);
					r.pipe(res);
					return;
				}
				let body = "";
				r.setEncoding("utf8")
					.on("data", (s) => {
						body += s;
					})
					.on("end", () => {
						if (/Chrom(e|ium)/.test(req.headers["user-agent"] || "")) {
							body = body.replaceAll(
								"@view-transition{navigation:auto}",
								"@view-transition{navigation:none}",
							);
						}
						if (mime.includes("text/html"))
							body = body.replace(/<head[^>]*>/i, (h) => h + arrival());
						if (school)
							body = body
								.replaceAll(origin + assets + "site.css", assets + "site.css")
								.replaceAll(
									origin + assets + "garden-scene.js",
									assets + "garden-scene.js",
								)
								.replaceAll(origin + assets + "images/", assets + "images/")
								.replaceAll(
									origin + "/wp-admin/admin-ajax.php",
									"/sample-visit",
								)
								.replaceAll(
									/<a\b[^>]*href="http:\/\/127\.0\.0\.1:8091\//g,
									(link) => link.replace(origin, "http://127.0.0.1:" + port),
								);
						res.writeHead(r.statusCode, headers);
						res.end(body);
					})
					.on("error", fail);
			},
		);
		remote.on("error", fail).setTimeout(8000, () => remote.destroy());
		remote.end();
	}).listen(port, "127.0.0.1");
}
