import { defineConfig } from "vite";
import { readFileSync, readdirSync } from "node:fs";
export default defineConfig({
	publicDir: "../public",
	server: { fs: { allow: [".."] } },
	plugins: [
		{
			name: "font-licenses",
			generateBundle() {
				for (const fileName of readdirSync("notices"))
					this.emitFile({
						type: "asset",
						fileName: "notices/" + fileName,
						source: readFileSync("notices/" + fileName),
					});
			},
		},
	],
	build: {
		rolldownOptions: {
			input: ["a/index.html", "b/index.html", "c/index.html"],
		},
	},
});
