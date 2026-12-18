import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
export async function packageSchool(dir) {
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
