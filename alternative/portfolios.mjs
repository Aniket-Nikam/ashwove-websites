// Offline packaging only. Reuse the approved Cloudflare release artifacts.
import {
	cpSync,
	readFileSync,
	writeFileSync,
	mkdirSync,
	readdirSync,
} from "node:fs";
import { join } from "node:path";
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
