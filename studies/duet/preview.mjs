import { build, preview } from "vite";
import { resolve } from "node:path";
const config = {
	configFile: false,
	root: resolve("studies/duet"),
	publicDir: false,
	build: {
		outDir: resolve("review/duet"),
		emptyOutDir: false,
		license: { fileName: "bundle-licenses.md" },
	},
	preview: {
		host: "127.0.0.1",
		port: 4330,
		strictPort: true,
		proxy: { "/art": "http://127.0.0.1:4310" },
	},
};
await build(config);
if (!process.argv.includes("--build-only")) (await preview(config)).printUrls();
