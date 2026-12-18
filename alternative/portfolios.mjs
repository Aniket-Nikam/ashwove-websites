// Offline packaging only. Reuse the approved Cloudflare release artifacts.
import {
	cpSync,
	readFileSync,
	writeFileSync,
	mkdirSync,
	readdirSync,
} from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
const source = process.argv[2];
if (!/^candidate\/\d+$/.test(source))
	throw Error("Supply the original Pages release bundle");
const dest = "candidate/" + Date.now();
mkdirSync(dest);
for (const id of ["rill", "frequency", "vellum"]) {
	const file = id + "-candidate.jsonc";
	const config = JSON.parse(readFileSync(join(source, file), "utf8"));
	if (
		config.name !== "ashwove-" + id ||
		config.workers_dev ||
		config.preview_urls ||
		config.assets.directory !== "./" + id ||
		config.vars?.STAGING_PROJECT
	)
		throw Error("Expected an offline release config for " + id);
	const dir = join(dest, id);
	cpSync(join(source, id), dir, { recursive: true });
	// Keep original dimensions and alpha. Only replace large delivery copies
	// when the smaller encoding saves at least 15 percent.
	for (const item of readdirSync(dir, { recursive: true })) {
		if (!item.endsWith(".webp")) continue;
		const path = join(dir, item);
		const bytes = readFileSync(path);
		if (id === "frequency" && /^print\d\.webp$/.test(item))
			await sharp(bytes)
				.resize({ width: 384 })
				.webp({ quality: 90 })
				.toFile(path.replace(".webp", "-small.webp"));
		if (bytes.length < 300000) continue;
		const smaller = await sharp(bytes)
			.webp({ quality: 88, alphaQuality: 100, effort: 5 })
			.toBuffer();
		if (smaller.length < bytes.length * 0.85) writeFileSync(path, smaller);
	}
	const theme = "/wp-content/themes/little-rill/assets/";
	const hints =
		id === "rill"
			? ["fraunces", "atkinson"]
					.map(
						(font) =>
							`<link rel="preload" as="font" type="font/woff2" crossorigin href="${theme}fonts/${font}.woff2">`,
					)
					.join("")
			: "";
	const home = join(dir, "index.html");
	const html = readFileSync(home, "utf8")
		.replace("<head>", "<head>" + hints)
		.replace(
			/(<img [^>]*?)src="(print\d)\.webp"/g,
			'$1src="$2.webp" srcset="$2-small.webp 384w, $2.webp 800w" sizes="(max-width: 640px) 25vw, 180px"',
		)
		.replace(
			/<script src="\/(ash-)?arrival\.js"/,
			'<script defer src="/$1arrival.js"',
		)
		.replace(
			/<img (?=[^>]*src="(?:print\d|[^"]*\/(?:making|outdoor-discovery|stories))\.webp")(?![^>]*loading=)/g,
			'<img loading="lazy" fetchpriority="low" ',
		);
	writeFileSync(home, html);
	const headers = join(dir, "_headers");
	const cache =
		id === "rill"
			? [theme + "*", "/wp-content/uploads/*"]
			: readdirSync(dir)
					.filter((name) => name.endsWith(".webp"))
					.map((name) => "/" + name);
	writeFileSync(
		headers,
		readFileSync(headers, "utf8") +
			cache
				.map((path) => `\n${path}\n  Cache-Control: public, max-age=86400\n`)
				.join(""),
	);
	let changed = 0;
	for (const item of readdirSync(dir, { recursive: true })) {
		if (item !== "_headers" && !item.endsWith(".html")) continue;
		const path = join(dir, item);
		const original = readFileSync(path, "utf8");
		const html = original.replaceAll(
			"https://ashwove.pages.dev",
			"https://ashwove.netlify.app",
		);
		if (original !== html) {
			writeFileSync(path, html);
			changed++;
		}
	}
	if (
		changed < 2 ||
		!readFileSync(join(dir, "_headers"), "utf8").includes(
			"frame-ancestors https://ashwove.netlify.app",
		) ||
		!readFileSync(join(dir, "index.html"), "utf8").includes(
			'data-studio="https://ashwove.netlify.app"',
		)
	)
		throw Error("Missing studio integration");
	writeFileSync(join(dest, file), JSON.stringify(config, null, 2));
}
console.log(dest);
