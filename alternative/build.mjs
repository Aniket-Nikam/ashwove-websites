import { projects } from "./projects.mjs";
import { execFileSync } from "node:child_process";
import {
	mkdirSync,
	writeFileSync,
	copyFileSync,
	cpSync,
	readFileSync,
} from "node:fs";
import { fields, form } from "./forms.mjs";
const root = "alternative/output/" + Date.now();
const out = root + "/public";
const probe = process.argv.includes("--probe");
const release = process.argv.includes("--release");
if (probe && release) throw Error("Choose a probe or a release");
for (const folder of [
	"public",
	"netlify/functions",
	"netlify/edge-functions",
	"src",
])
	mkdirSync(root + "/" + folder, { recursive: true });
if (probe) {
	writeFileSync(out + "/index.html", "Private access test");
	writeFileSync(out + "/404.html", "Unavailable");
} else {
	const env = {
		...process.env,
		VITE_SITE_ORIGIN: "https://ashwove.netlify.app",
		VITE_RILL_DEMO: "yes",
		VITE_PRIVATE_PREVIEW: release ? "no" : "yes",
		VITE_PROJECT_COPIES: release ? "yes" : "no",
		VITE_NETLIFY_FORMS: "yes",
	};
	const origins = ["frequency", "vellum", "rill"].map(
		(k) =>
			(env["VITE_" + k.toUpperCase() + "_ORIGIN"] =
				"https://ashwove-" +
				k +
				(release ? "" : "-compare") +
				".ashwovestudio.workers.dev"),
	);
	const built = execFileSync(
		process.execPath,
		["edge/package.mjs", "--studio-only", ...(release ? ["--index"] : [])],
		{ env, encoding: "utf8" },
	)
		.trim()
		.split(/\r?\n/)
		.at(-1);
	cpSync(built + "/studio", out, { recursive: true });
	if (release)
		await projects(
			out,
			process.env.ASHWOVE_PROJECT_BUNDLE || "candidate/1797610513392",
		);
	const headers = out + "/_headers";
	if (!release)
		writeFileSync(
			headers,
			readFileSync(headers, "utf8")
				.replace("form-action 'none'", "form-action " + origins.join(" "))
				.replace("frame-src ", "frame-src 'self' "),
		);
}
const names = Object.keys(
	fields(
		{
			business: "",
			country: "",
			name: "",
			email: "",
			url: "",
			goal: "",
			tools: "",
			notes: "",
			time: "",
			budget: "",
			service: "",
			preserve: [],
			requirements: [],
			estimate: { quote: [] },
		},
		"",
	),
);
writeFileSync(
	out + "/received.html",
	`<!doctype html><meta name="robots" content="noindex"><form hidden method="POST" name="${form}" data-netlify="true" netlify-honeypot="website2"><input name="website2">${names.map((name) => '<input name="' + name + '">').join("")}</form>`,
);
mkdirSync(root + "/netlify/edge-functions/lib");
for (const path of ["netlify/edge-functions/lib/mode.mjs", "netlify/mode.mjs"])
	writeFileSync(root + "/" + path, "export const review = " + !release + ";\n");
copyFileSync(
	"alternative/preview.mjs",
	root + "/netlify/edge-functions/lib/preview.mjs",
);
copyFileSync(
	"edge/demo-visit.mjs",
	root + "/netlify/edge-functions/lib/demo-visit.mjs",
);
writeFileSync(
	root + "/netlify/edge-functions/gate.mjs",
	readFileSync("alternative/gate.mjs", "utf8")
		.replace("../edge/demo-visit.mjs", "./lib/demo-visit.mjs")
		.replace("./preview.mjs", "./lib/preview.mjs")
		.replace("./mode.mjs", "./lib/mode.mjs"),
);
for (const f of ["enquiry", "submission-created"])
	copyFileSync(
		"alternative/" + f + ".mjs",
		root + "/netlify/functions/" + f + ".mjs",
	);
for (const f of ["validation.mjs", "src/catalog.ts"])
	copyFileSync(f, root + "/" + f);
writeFileSync(
	root + "/netlify/forms.mjs",
	readFileSync("alternative/forms.mjs", "utf8"),
);
for (const f of ["enquiry", "submission-created"]) {
	const p = root + "/netlify/functions/" + f + ".mjs";
	writeFileSync(
		p,
		readFileSync(p, "utf8")
			.replace('"./forms.mjs"', '"../forms.mjs"')
			.replace('"./mode.mjs"', '"../mode.mjs"'),
	);
}
writeFileSync(
	root + "/netlify.toml",
	'[build]\ncommand = "node --check netlify/edge-functions/gate.mjs && node --check netlify/functions/enquiry.mjs"\npublish = "public"\nfunctions = "netlify/functions"\nedge_functions = "netlify/edge-functions"\n[functions]\nnode_bundler = "esbuild"\n',
);
console.log(root);
