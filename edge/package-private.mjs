// Build only. Review and deploy each generated config explicitly.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { isAbsolute } from "node:path";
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
async function packageSchool(dir) {
	const theme = "/wp-content/themes/little-rill/assets/";
	const files = [
		..."site.css taste-refinement.css interaction-fixes.css garden-theatre.css garden-story.css giraffe-scrollbar.css readiness.css completion.css journey.css inner-pages.css chapter-pages.css journey.js site.js giraffe-scrollbar.js garden-scene.js inner-pages.js site-icon.svg fonts/atkinson.woff2 fonts/fraunces.woff2"
			.split(" ")
			.map((f) => theme + f),
		..."builders cursor-cat-happy.svg cursor-cat.svg cursor-dog-party.svg cursor-dog.svg discovery-corner garden-desktop garden-mobile garden-play-bank-dry garden-stage giraffe-body.svg giraffe-head.svg making outdoor-discovery paper-bird paper-boat paper-sprig puppet-boy puppet-canopy puppet-pink puppet-poppies puppet-stones puppet-yellow stories stream.svg"
			.split(" ")
			.map((f) => theme + "images/" + f + (f.includes(".") ? "" : ".webp")),
		..."making stories discovery-corner outdoor-discovery"
			.split(" ")
			.map((f) => "/wp-content/uploads/2026/12/" + f + ".webp"),
		"/wp-includes/js/wp-emoji-release.min.js",
		"/wp-includes/js/wp-emoji-loader.min.js",
	];
	for (const path of files) {
		const r = await fetch("http://127.0.0.1:8091" + path, {
			redirect: "error",
			signal: AbortSignal.timeout(5000),
		});
		if (
			!r.ok ||
			!/^(image\/|font\/|text\/(css|javascript)|application\/(javascript|octet-stream))/.test(
				r.headers.get("content-type") || "",
			)
		)
			throw Error("Unexpected school asset: " + path);
		mkdirSync(dir + path.slice(0, path.lastIndexOf("/")), { recursive: true });
		writeFileSync(dir + path, new Uint8Array(await r.arrayBuffer()));
	}
	const shared = ["making", "stories", "discovery-corner", "outdoor-discovery"]
		.map((x) => x + ".webp")
		.filter((file) =>
			readFileSync(dir + theme + "images/" + file).equals(
				readFileSync(dir + "/wp-content/uploads/2026/12/" + file),
			),
		);
	writeFileSync(dir + "/ash-arrival.js", readFileSync("public/arrival.js"));
	writeFileSync(
		dir + "/_headers",
		"/*\n  X-Content-Type-Options: nosniff\n  Content-Security-Policy: default-src 'none'; frame-ancestors 'none'\n",
	);
	return shared.join(",");
}
