import { defineConfig } from "vite";
// Keep the same local-only asset and health endpoints during hot reload.
export default defineConfig({
	server: {
		proxy: {
			"/art": "http://127.0.0.1:4310",
			"/ready": "http://127.0.0.1:4310",
		},
	},
	build: { license: { fileName: "bundle-licenses.md" } },
});
