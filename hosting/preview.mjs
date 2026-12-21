// Loopback only. Never submit a real enquiry from the offline package.
import { createServer } from "node:http";
import { readFileSync, statSync, createReadStream } from "node:fs";
import { resolve, extname } from "node:path";
import { pipeline } from "node:stream";
const bundle = process.argv[2];
if (!/^candidate\/\d+\/vercel$/.test(bundle))
	throw Error("Supply the output of npm run package:vercel");
const config = JSON.parse(readFileSync(bundle + "/vercel.json", "utf8"));
const types = {
	".html": "text/html; charset=utf-8",
	".js": "text/javascript",
	".css": "text/css",
	".webp": "image/webp",
	".svg": "image/svg+xml",
	".woff2": "font/woff2",
	".png": "image/png",
	".jpg": "image/jpeg",
	".mp3": "audio/mpeg",
	".ico": "image/x-icon",
	".webmanifest": "application/manifest+json",
	".txt": "text/plain",
	".xml": "application/xml",
};
const host = "127.0.0.1",
	port = 4391,
	origin = "http://" + host + ":" + port;
process.env.ASHWOVE_SITE = origin;
const visit = (await import("../" + bundle + "/api/visit.js")).default;
const server = createServer(async (req, res) => {
	const stop = (status) => {
		res.writeHead(status);
		res.end();
	};
	res.setHeader("Cache-Control", "no-store");
	if (req.headers.host !== host + ":" + port) return stop(403);
	if (!req.url.startsWith("/") || req.url.startsWith("//")) return stop(400);
	const path = req.url.split("?")[0];
	if (!/^\/[a-zA-Z0-9_./-]*$/.test(path) || path.includes(".."))
		return stop(404);
	for (const row of config.headers)
		if (new RegExp("^" + row.source + "$").test(path))
			for (const { key, value } of row.headers)
				if (key !== "Cache-Control") res.setHeader(key, value);
	res.setHeader("X-Robots-Tag", "noindex");
	if (path === "/projects/little-rill/sample-visit" && req.method === "POST") {
		try {
			if (
				req.headers.origin !== origin ||
				!(Number(req.headers["content-length"]) <= 8192)
			)
				return stop(403);
			const response = await visit.fetch(
				new Request(origin + path, {
					method: "POST",
					headers: req.headers,
					body: req,
					duplex: "half",
				}),
			);
			res.writeHead(response.status, Object.fromEntries(response.headers));
			res.end(await response.text());
			return;
		} catch {
			return stop(400);
		}
	}
	if (path === "/api/enquiry") return stop(503);
	if (!["GET", "HEAD"].includes(req.method)) return stop(405);
	let file = resolve(bundle + "/public", "." + path);
	if (
		/^\/projects\/vellum\/(appointments|treatments|colour-atelier|studio)$/.test(
			path,
		)
	)
		file = resolve(bundle + "/public/projects/vellum/index.html");
	if (statSync(file, { throwIfNoEntry: false })?.isDirectory())
		file += "/index.html";
	else if (!extname(file)) file += ".html";
	if (!statSync(file, { throwIfNoEntry: false })?.isFile()) return stop(404);
	res.setHeader(
		"Content-Type",
		types[extname(file)] || "application/octet-stream",
	);
	if (req.method === "HEAD") return stop(200);
	pipeline(createReadStream(file), res, () => {});
});
server.listen(port, host, () => console.log(origin));
