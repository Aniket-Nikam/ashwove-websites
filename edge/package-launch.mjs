// Local build only. The generated configs deliberately have no public routes.
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import assert from "node:assert/strict";
const env = { ...process.env, VITE_PRIVATE_PREVIEW: "no" };
for (const [key, name] of Object.entries({
	SITE: "studio",
	FREQUENCY: "frequency",
	VELLUM: "vellum",
	RILL: "rill",
}))
	env["VITE_" + key + "_ORIGIN"] =
		"https://ashwove-" + name + ".ashwovestudio.workers.dev";
const dir = execFileSync(process.execPath, ["edge/package.mjs", "--index"], {
	env,
	encoding: "utf8",
})
	.trim()
	.split(/\r?\n/)
	.at(-1);
const read = (file) => readFileSync(dir + "/" + file, "utf8");
for (const project of ["studio", "frequency", "vellum"]) {
	const cfg = JSON.parse(read(project + ".jsonc"));
	assert.equal(cfg.workers_dev, false);
	assert.equal(cfg.preview_urls, false);
	assert.equal(cfg.routes, undefined);
	if (project === "studio") {
		assert.equal(cfg.vars.SITE, env.VITE_SITE_ORIGIN);
		assert.deepEqual(cfg.assets.run_worker_first, ["/api/enquiry"]);
		assert.equal(cfg.durable_objects.bindings[0].name, "INBOX");
	}
	for (const file of readdirSync(dir + "/" + project, { recursive: true })) {
		if (!/\.(html|js|css|xml)$/.test(file)) continue;
		const txt = read(project + "/" + file);
		assert.ok(
			!/ashwove-\w+-staging\.|\/_preview\/|PRIVATE KEY|STAGING_AUTH|RILL_ORIGIN_KEY|REFRESH_TOKEN|CLIENT_SECRET/.test(
				txt,
			),
			"Unexpected private staging reference in " + file,
		);
	}
}
for (const path of [
	"index",
	"work/frequency",
	"work/vellum",
	"work/little-rill",
]) {
	const doc = read("studio/" + path + ".html");
	assert.ok(doc.includes('content="index,follow"'));
	assert.ok(doc.includes(env.VITE_SITE_ORIGIN + "/night/share.jpg"));
	assert.ok(
		doc.includes(
			'rel="canonical" href="' +
				env.VITE_SITE_ORIGIN +
				(path === "index" ? "" : "/" + path) +
				'"',
		),
	);
}
assert.equal(read("studio/sitemap.xml").match(/<loc>/g)?.length, 4);
assert.ok(read("studio/_headers").includes(env.VITE_RILL_ORIGIN));
console.log(
	dir,
	env.VITE_SITE_ORIGIN,
	"offline only; school origin and Gmail release checks outstanding",
);
