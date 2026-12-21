import { readFileSync } from "node:fs";
import { defineConfig, loadEnv } from "vite";
// Keep the same local-only asset and health endpoints during hot reload.
export default defineConfig(({ mode }) => {
	const env = loadEnv(mode, process.cwd(), "VITE_");
	const origins = ["SITE", "FREQUENCY", "VELLUM", "RILL"].map(
		(k) => env["VITE_" + k + "_ORIGIN"],
	);
	const site = origins[0];
	if (mode === "staging" || origins.some(Boolean)) {
		if (
			(env.VITE_PROJECT_COPIES === "yes"
				? ![1, 4].includes(new Set(origins).size)
				: new Set(origins).size !== 4) ||
			origins.some(
				(v) => !v || !v.startsWith("https://") || new URL(v).origin !== v,
			)
		)
			throw Error(
				"Use distinct HTTPS origins or one shared origin for local project copies. See RELEASE.md.",
			);
	}
	return {
		server: {
			proxy: {
				"/art": "http://127.0.0.1:4330",
				"/ready": "http://127.0.0.1:4330",
			},
		},
		plugins: [
			{
				name: "night-garden-release",
				apply: "build",
				transformIndexHtml(html) {
					return site
						? html.replace(
								'content="/night/share.jpg"',
								'content="' + site + '/night/share.jpg"',
							)
						: html;
				},
				generateBundle() {
					for (const fileName of [
						"404.html",
						"arrival.js",
						"fallback.js",
						"DM-Sans-LICENSE.txt",
						"Italiana-LICENSE.txt",
						"night/icon.svg",
						"night/word.svg",
						"night/retain.svg",
						"night/moon.webp",
						"night/sun.webp",
						"night/share.jpg",
					]) {
						this.emitFile({
							type: "asset",
							fileName,
							source: readFileSync("public/" + fileName),
						});
					}
				},
			},
		],
		build: {
			copyPublicDir: false,
			license: { fileName: "bundle-licenses.md" },
		},
	};
});
