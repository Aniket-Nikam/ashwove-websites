// Build only. Review and deploy each generated config explicitly.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { isAbsolute } from "node:path";
import { packageSchool } from "./school-assets.mjs";
const secretsFile = process.env.ASHWOVE_STAGING_SECRETS;
if (!secretsFile || !isAbsolute(secretsFile))
	throw Error("Set private absolute ASHWOVE_STAGING_SECRETS");
const secrets = JSON.parse(readFileSync(secretsFile));
if (!secrets.STAGING_AUTH || !secrets.RILL_ORIGIN_KEY)
	throw Error("Missing private staging credentials");
const names = {
	SITE: "ashwove-contact-staging",
	FREQUENCY: "ashwove-frequency-staging",
	VELLUM: "ashwove-vellum-staging",
	RILL: "ashwove-rill-staging",
};
const env = { ...process.env, VITE_PRIVATE_PREVIEW: "yes" };
for (const [key, value] of Object.entries(names))
	env["VITE_" + key + "_ORIGIN"] =
		"https://" + value + ".ashwovestudio.workers.dev";
const directory = execFileSync(process.execPath, ["edge/package.mjs"], {
	env,
	encoding: "utf8",
})
	.trim()
	.split(/\r?\n/)
	.at(-1);
const policy = directory + "/studio/_headers";
writeFileSync(
	policy,
	readFileSync(policy, "utf8").replace("frame-src ", "frame-src 'self' "),
);
for (const [name, project] of [
	["studio", ""],
	["frequency", "frequency"],
	["vellum", "vellum"],
	["rill", "little-rill"],
]) {
	const c = JSON.parse(
		readFileSync(
			directory + "/" + (name === "rill" ? "studio" : name) + ".jsonc",
		),
	);
	c.name =
		names[
			{
				studio: "SITE",
				frequency: "FREQUENCY",
				vellum: "VELLUM",
				rill: "RILL",
			}[name]
		];
	c.account_id = "d8e084140c077e5bbca7f795254f9d7f";
	c.main = "../../edge/private-staging.mjs";
	c.workers_dev = true;
	c.preview_urls = false;
	c.observability = { enabled: false };
	c.assets.binding = "ASSETS";
	c.assets.run_worker_first = true;
	c.vars = {
		SITE: env.VITE_SITE_ORIGIN,
		...(project ? { STAGING_PROJECT: project } : {}),
	};
	if (project) {
		delete c.durable_objects;
		delete c.migrations;
	}
	if (name === "rill") {
		mkdirSync(directory + "/rill", { recursive: true });
		writeFileSync(directory + "/rill/404.html", "Private school staging");
		c.vars.RILL_SHARED_IMAGES = await packageSchool(directory + "/rill");
		c.assets.directory = "./rill";
		c.durable_objects = {
			bindings: [{ name: "SCHOOL", class_name: "SchoolBridge" }],
		};
		c.migrations = [{ tag: "school-v1", new_sqlite_classes: ["SchoolBridge"] }];
	}
	writeFileSync(
		directory + "/" + name + "-private.jsonc",
		JSON.stringify(c, null, 2),
	);
}
console.log(directory);
