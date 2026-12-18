import { build } from "vite";
import sharp from "sharp";
import {
	readFileSync,
	writeFileSync,
	mkdirSync,
	copyFileSync,
	readdirSync,
	statSync,
} from "node:fs";
import { join, dirname } from "node:path";
import { homedir } from "node:os";

const fixture = process.argv.includes("--fixture"),
	index = process.argv.includes("--index");
if (index && fixture) throw Error("Fixture cannot be indexed");
process.env.VITE_PUBLIC_LAUNCH = index ? "yes" : "no";
const origins = ["SITE", "FREQUENCY", "VELLUM", "RILL"].map((key) => {
	const name = "VITE_" + key + "_ORIGIN";
	if (fixture)
		process.env[name] = "https://" + key.toLowerCase() + ".example.invalid";
	const value = process.env[name];
	if (
		!value ||
		!/^https:\/\/[a-z0-9.-]+$/.test(value) ||
		new URL(value).origin !== value
	)
		throw Error("Set " + name);
	return value;
});
const [studio, frequency, vellum, rill] = origins;
const root = "candidate/" + Date.now();
const site = root + "/studio",
	f = root + "/frequency",
	v = root + "/vellum";
const read = (path) => readFileSync(path, "utf8");
function put(path, value) {
	mkdirSync(dirname(path), { recursive: true });
	writeFileSync(path, value);
}
function copy(source, target) {
	mkdirSync(dirname(target), { recursive: true });
	copyFileSync(source, target);
}
const sources = {
	f:
		process.env.FREQUENCY_DIR ||
		join(
			homedir(),
			".codex/worktrees/frequency/ashwove-websites/apps/frequency-audio",
		),
	v: process.env.VELLUM_DIST || "../vellum/dist",
	l:
		process.env.RILL_IMAGES ||
		"../ashwove-websites/apps/little-rill/theme/little-rill/assets/images",
};
await build({ mode: "staging", build: { outDir: site }, logLevel: "warn" });
if (index) {
	for (const flower of ["sun", "moon"])
		await sharp(site + "/night/" + flower + ".webp")
			.resize({ width: 640 })
			.webp({ quality: 90, alphaQuality: 100 })
			.toFile(site + "/night/" + flower + "-640.webp");
}
for (const part of "f/f01 f/print0 f/print1 f/print2 v/13020889 v/15491629 l/garden-desktop l/stories l/paper-bird l/paper-boat".split(
	" ",
)) {
	copy(
		join(sources[part[0]], part.slice(2) + ".webp"),
		site + "/art/" + part + ".webp",
	);
}
const hints =
	process.env.VITE_PROJECT_COPIES === "yes"
		? ""
		: [rill, frequency, vellum]
				.map((origin) => '<link rel="preconnect" href="' + origin + '">')
				.join("");
const fonts = readdirSync(site + "/assets")
	.filter((file) =>
		/^(dm-sans|italiana)-latin-(wght|400)-normal-[\w-]+\.woff2$/.test(file),
	)
	.map(
		(file) =>
			'<link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/' +
			file +
			'">',
	)
	.join("");
const base = read(site + "/index.html").replace("</title>", "</title>" + fonts);
const pages = [
	["", "", ""],
	[
		"/work/frequency",
		"F–01 FREQUENCY",
		"Explore a working cassette player with four tapes and live audio visualisation.",
	],
	[
		"/work/vellum",
		"VELLUM",
		"Try nail colours and plan a salon visit in an interactive consultation demo.",
	],
	[
		"/work/little-rill",
		"Little Rill",
		"Explore an illustrated WordPress kindergarten site with a paper garden and visit planner.",
	],
];
for (const [path, name, description] of pages) {
	let html = base.replace(
		"</head>",
		'<link rel="canonical" href="' +
			studio +
			path +
			'"><meta property="og:url" content="' +
			studio +
			path +
			'"></head>',
	);
	if (name)
		html = html
			.replaceAll(
				"Ashwove Studio — Website redesign",
				name + " — Ashwove Studio",
			)
			.replace(
				/((?:name="description"|property="og:description") content=")[^"]+/g,
				"$1" + description,
			);
	if (path !== "/work/frequency")
		html = html.replace(
			'<link rel="preload" as="image" href="/art/f/f01.webp">',
			"",
		);
	if (!path) html = html.replace("</head>", hints + "</head>");
	if (index)
		html = html.replace(
			'<link rel="preload" as="image" href="/night/sun.webp">',
			path
				? ""
				: '<link rel="preload" as="image" fetchpriority="high" imagesrcset="/night/sun-640.webp 640w, /night/sun.webp 1360w" imagesizes="(max-width: 740px) 110vw, (max-width: 960px) 90vw, 65vw">',
		);
	if (index) html = html.replace('content="noindex"', 'content="index,follow"');
	put(site + (path || "/index") + ".html", html);
}
put(
	site + "/robots.txt",
	index
		? "User-agent: *\nAllow: /\nSitemap: " + studio + "/sitemap.xml\n"
		: "User-agent: *\nDisallow: /\n",
);
if (index)
	put(
		site + "/sitemap.xml",
		'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
			pages
				.map(([path]) => "<url><loc>" + studio + path + "</loc></url>")
				.join("") +
			"</urlset>",
	);
function headers(dir, policy) {
	put(
		dir + "/_headers",
		"/*\n  Strict-Transport-Security: max-age=31536000\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n  Content-Security-Policy: default-src 'self'; base-uri 'none'; object-src 'none'; form-action 'none'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; " +
			policy +
			"\n" +
			(dir === site && index ? "" : "  X-Robots-Tag: noindex\n") +
			"/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n" +
			(dir === site && index
				? "/art/*\n  Cache-Control: public, max-age=3600\n/night/*\n  Cache-Control: public, max-age=3600\n"
				: ""),
	);
}
headers(
	site,
	"frame-ancestors 'none'; frame-src " + origins.slice(1).join(" "),
);
if (process.argv.includes("--studio-only")) {
	console.log(root);
	process.exit(0);
}
const tracks = [];
for (const file of readdirSync(sources.f)) {
	if (
		!/^(app\.js|table\.js|(?:style|table)\.css|(?:index|design|player)\.html|(?:cylinder-five|divider|night-owl|something-elated)\.mp3|(?:drawing|f01|favicon)\.svg|(?:f01|print[0-3]|grain)\.webp|favicon\.(ico|png)|touch\.png|share\.jpg|MUSIC-LICENSES\.md)$/.test(
			file,
		)
	)
		continue;
	copy(join(sources.f, file), f + "/" + file);
	if (file.endsWith(".mp3")) tracks.push("/" + file);
}
if (tracks.length !== 4) throw Error("Missing recordings");
for (const file of readdirSync(sources.v, { recursive: true })) {
	if (
		/^(?:assets[\\/][\w.-]+\.(?:woff2?|css|js)|\d+\.webp|Manrope-LICENSE\.txt|mark\.svg|index\.html)$/.test(
			file,
		)
	)
		copy(join(sources.v, file), join(v, file));
}
for (const [dir, project, files] of [
	[f, "frequency", ["index", "player", "design"]],
	[v, "vellum", ["index"]],
]) {
	headers(dir, "frame-ancestors " + studio);
	copy("public/arrival.js", dir + "/arrival.js");
	for (const page of files) {
		const path = dir + "/" + page + ".html";
		put(
			path,
			read(path)
				.replaceAll("http://127.0.0.1:8176", frequency)
				.replace(
					"<head>",
					'<head><script src="/arrival.js" data-studio="' +
						studio +
						'" data-project="' +
						project +
						'"></script>',
				),
		);
	}
}
for (const slug of ["appointments", "treatments", "colour-atelier", "studio"])
	copy(v + "/index.html", v + "/" + slug + ".html");
// Only the landing route uses both mirror images.
put(
	v + "/index.html",
	read(v + "/index.html").replace(
		"<head>",
		'<head><link rel="preload" as="image" href="/13020889.webp"><link rel="preload" as="image" href="/15491629.webp">',
	),
);
put(
	root + "/little-rill/ashwove.php",
	"<?php\nif (!defined('ABSPATH')) exit;\nadd_action('wp_head', static function () {\n if (is_admin() || is_user_logged_in()) return;\n echo '<script src=\"' . esc_url(plugins_url('arrival.js', __FILE__)) . '\" data-studio=\"" +
		studio +
		'" data-project="little-rill"></script>\';\n}, 1);\n',
);
copy("public/arrival.js", root + "/little-rill/arrival.js");
for (const name of ["studio", "frequency", "vellum"]) {
	const config = {
		name: "ashwove-" + name,
		compatibility_date: "2026-05-01",
		compatibility_flags: ["fetch_redirect_error"],
		workers_dev: false,
		preview_urls: false,
		assets: { directory: "./" + name },
	};
	if (name !== "vellum") {
		config.main =
			"../../edge/" + (name === "studio" ? "contact" : "audio") + ".mjs";
		config.assets.binding = "ASSETS";
		config.assets.run_worker_first =
			name === "studio" ? ["/api/enquiry"] : tracks;
	}
	if (name === "studio")
		Object.assign(config, {
			vars: { SITE: studio },
			durable_objects: { bindings: [{ name: "INBOX", class_name: "Inbox" }] },
			migrations: [{ tag: "v1", new_sqlite_classes: ["Inbox"] }],
		});
	put(root + "/" + name + ".jsonc", JSON.stringify(config, null, 2));
	const sizes = readdirSync(root + "/" + name, { recursive: true })
		.map((file) => statSync(join(root, name, file)))
		.filter((s) => s.isFile())
		.map((s) => s.size);
	console.log(
		name,
		sizes.length,
		sizes.reduce((a, b) => a + b),
		Math.max(...sizes),
	);
}
console.log(root);
