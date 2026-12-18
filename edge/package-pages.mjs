// Build only. No upload or credentials. Review is private by default.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync, copyFileSync } from "node:fs";
import { schoolDemo } from "./school-demo.mjs";
const review = !process.argv.includes("--release");
const account_id = "d8e084140c077e5bbca7f795254f9d7f";
const SITE = "https://ashwove.pages.dev";
const name = (key) => "ashwove-" + key + (review ? "-compare" : "");
const env = {
	...process.env,
	VITE_SITE_ORIGIN: SITE,
	VITE_PRIVATE_PREVIEW: review ? "yes" : "no",
	VITE_RILL_DEMO: "yes",
};
for (const k of ["frequency", "vellum", "rill"])
	env["VITE_" + k.toUpperCase() + "_ORIGIN"] =
		"https://" + name(k) + ".ashwovestudio.workers.dev";
const dir = execFileSync(
	process.execPath,
	["edge/package.mjs", ...(review ? [] : ["--index"])],
	{ env, encoding: "utf8" },
)
	.trim()
	.split(/\r?\n/)
	.at(-1);
const read = (f) => readFileSync(dir + "/" + f, "utf8");
const put = (f, s) =>
	writeFileSync(
		dir + "/" + f,
		typeof s === "string" ? s : JSON.stringify(s, null, 2),
	);
const choices = await schoolDemo(dir + "/rill", SITE);
if (review)
	put(
		"studio/_headers",
		read("studio/_headers")
			.replace(
				"form-action 'none'",
				"form-action " +
					[
						env.VITE_FREQUENCY_ORIGIN,
						env.VITE_VELLUM_ORIGIN,
						env.VITE_RILL_ORIGIN,
					].join(" "),
			)
			.replace("frame-src ", "frame-src 'self' "),
	);
for (const key of ["studio", "frequency", "vellum", "rill"]) {
	const c = JSON.parse(read((key === "rill" ? "studio" : key) + ".jsonc"));
	c.account_id = account_id;
	c.name = name(key === "studio" ? "enquiries" : key);
	c.workers_dev = review && key !== "studio";
	c.preview_urls = false;
	c.observability = { enabled: false };
	if (key === "rill") {
		delete c.durable_objects;
		delete c.migrations;
		c.assets = {
			directory: "./rill",
			binding: "ASSETS",
			run_worker_first: true,
		};
		c.main = "../../edge/demo-public.mjs";
		c.vars = { PROGRAMMES: JSON.stringify(choices) };
	}
	if (review) {
		c.main = "../../edge/private-staging.mjs";
		c.assets.binding = "ASSETS";
		c.assets.run_worker_first = true;
		c.vars = {
			...c.vars,
			SITE,
			...(key === "studio"
				? {}
				: { STAGING_PROJECT: key === "rill" ? "little-rill" : key }),
		};
	} else if (key === "studio") {
		delete c.assets;
		c.main = "../../edge/enquiry-only.mjs";
	}
	put(key + "-candidate.jsonc", c);
}
mkdirSync(dir + "/pages", { recursive: true });
const output = review ? "review-only" : "../studio";
if (review) {
	mkdirSync(dir + "/pages/" + output, { recursive: true });
	put("pages/review-only/404.html", "Private review");
}
copyFileSync("edge/pages-entry.mjs", dir + "/pages/" + output + "/_worker.js");
put("pages/" + output + "/_routes.json", {
	version: 1,
	include: review ? ["/*"] : ["/api/enquiry"],
	exclude: [],
});
put("pages/wrangler.jsonc", {
	name: "ashwove",
	pages_build_output_dir: "./" + output,
	compatibility_date: "2026-05-01",
	vars: { REVIEW: review ? "yes" : "no" },
	services: [{ binding: "ENQUIRIES", service: name("enquiries") }],
});
console.log(dir);
