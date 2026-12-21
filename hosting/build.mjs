import { execFileSync } from "node:child_process";
import { build } from "vite";
import {
	readFileSync,
	writeFileSync,
	mkdirSync,
	readdirSync,
	copyFileSync,
	cpSync,
	unlinkSync,
} from "node:fs";
import { projects } from "../alternative/projects.mjs";
const site = process.env.ASHWOVE_SITE || "https://ashwove.example";
if (!/^https:\/\/[a-z0-9.-]+$/.test(site) || new URL(site).origin !== site)
	throw Error("Use an exact HTTPS origin");
const read = (p) => readFileSync(p, "utf8");
const env = {
	...process.env,
	VITE_SITE_ORIGIN: site,
	VITE_RILL_DEMO: "yes",
	VITE_BURGER: "yes",
	VITE_VERCEL_SITE: "yes",
	VITE_NETLIFY_FORMS: "no",
	VITE_PROJECT_COPIES: "yes",
	VITE_PRIVATE_PREVIEW: "no",
};
for (const key of ["FREQUENCY", "VELLUM", "RILL"])
	env["VITE_" + key + "_ORIGIN"] = site;
const base = execFileSync(
	process.execPath,
	["edge/package.mjs", "--studio-only", "--index"],
	{ env, encoding: "utf8" },
)
	.trim()
	.split(/\r?\n/)
	.at(-1);
const root = base + "/vercel",
	out = root + "/public";
cpSync(base + "/studio", out, { recursive: true });
await projects(
	out,
	process.env.ASHWOVE_PROJECT_BUNDLE || "candidate/1797610513392",
	site,
);
unlinkSync(out + "/_headers");
const burger = process.env.BURGER_DIR || "../BurgerTheory/apps/burger-theory";
const target = out + "/projects/burger-theory";
const three = burger + "/node_modules/three";
if (JSON.parse(read(three + "/package.json")).version !== "0.180.0")
	throw Error("Check Three version");
for (const rel of readdirSync(burger + "/public", { recursive: true })) {
	const path = rel.replaceAll("\\", "/");
	if (
		["art", "fonts", "models", "art/bean.webp", "art/rings.webp"].includes(path)
	)
		continue;
	if (
		!/^(index\.html|style\.css|(shop|burger)\.js|(mark|grain)\.svg|art\/[\w-]+\.webp|fonts\/[\w-]+\.(woff2|txt)|models\/[\w-]+\.js)$/.test(
			path,
		)
	)
		throw Error("Unexpected Burger asset " + path);
	const file = target + "/" + path;
	mkdirSync(file.slice(0, file.lastIndexOf("/")), { recursive: true });
	copyFileSync(burger + "/public/" + path, file);
}
for (const f of ["three.module.min.js", "three.core.min.js"])
	copyFileSync(three + "/build/" + f, target + "/" + f);
copyFileSync(three + "/LICENSE", target + "/three-LICENSE.txt");
writeFileSync(
	target + "/geometry.js",
	read(three + "/examples/jsm/utils/BufferGeometryUtils.js").replaceAll(
		"from 'three'",
		"from './three.module.min.js'",
	),
);
writeFileSync(
	target + "/index.html",
	read(target + "/index.html")
		.replace(/<script type="importmap">.*?<\/script>/, "")
		.replace(
			"<body>",
			'<body><a class="back-studio" href="/#burger-theory">← Ashwove</a>',
		),
);
writeFileSync(
	target + "/style.css",
	read(target + "/style.css") +
		"\n.back-studio{position:fixed;top:76px;left:10px;z-index:12;padding:12px;background:#fff4d9;color:#271609;border-radius:8px;font:600 14px sans-serif}body:has(dialog[open]) .back-studio{display:none}",
);
for (const name of ["enquiry", "visit"])
	await build({
		configFile: false,
		envDir: false,
		publicDir: false,
		logLevel: "warn",
		build: {
			ssr: "hosting/" + name + ".mjs",
			outDir: root + "/api",
			emptyOutDir: false,
			rollupOptions: { output: { entryFileNames: name + ".js" } },
		},
	});
writeFileSync(
	root + "/package.json",
	JSON.stringify({ private: true, type: "module", engines: { node: "24.x" } }),
);
copyFileSync("hosting/vercel.json", root + "/vercel.json");
console.log(root);
