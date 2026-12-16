// Run from the repository root with the unchanged Turn review server on 4310.
import { build, preview } from "vite";
import { resolve } from "node:path";
const config = {
	configFile: false,
	root: resolve("studies/imprint"),
	publicDir: false,
	build: {
		outDir: resolve("review/imprint"),
		emptyOutDir: false,
		license: { fileName: "bundle-licenses.md" },
	},
	preview: {
		host: "127.0.0.1",
		port: 4328,
		strictPort: true,
		proxy: { "/art": "http://127.0.0.1:4310" },
	},
};
await build(config);
if (!process.argv.includes("--build-only")) {
	const server = await preview(config);
	server.printUrls();
}
