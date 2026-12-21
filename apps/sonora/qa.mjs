import { preview } from "vite";
import { mkdir } from "node:fs/promises";
await mkdir("evidence", { recursive: true });
const server = await preview({
	preview: { host: "127.0.0.1", port: 5190, strictPort: true },
});
try {
	await import(
		process.argv[2] === "film"
			? "./film.mjs"
			: process.argv[2] === "visual"
				? "./review.mjs"
				: "./verify.mjs"
	);
} finally {
	await server.close();
}
