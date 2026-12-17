import { unstable_dev } from "wrangler";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const dir = process.argv[2];
for (const [name, script] of [
	["studio", "contact"],
	["frequency", "audio"],
]) {
	const config = dir + "/" + name + ".jsonc";
	const { SITE } = JSON.parse(readFileSync(config, "utf8")).vars || {};
	assert.ok(
		!SITE || SITE === "https://site.example.invalid",
		"Use --fixture output only",
	);
	const worker = await unstable_dev("edge/" + script + ".mjs", {
		config,
		ip: "127.0.0.1",
		port: 0,
		persist: false,
		local: true,
		experimental: { disableExperimentalWarning: true },
		vars: SITE
			? {
					SITE,
					MAILBOX: "fixture@gmail.com",
					CLIENT_ID: "fixture",
					CLIENT_SECRET: "fixture",
					REFRESH_TOKEN: "fixture",
				}
			: {},
	});
	try {
		const get = (path, options) =>
			fetch("http://127.0.0.1:" + worker.port + path, options);
		if (name === "studio") {
			for (const path of [
				"/",
				"/work/vellum",
				"/work/frequency",
				"/work/little-rill",
				"/art/f/f01.webp",
				"/night/share.jpg",
				"/night/icon.svg",
				"/missing",
			]) {
				const r = await get(path);
				console.log(path, r.status);
				assert.equal(r.status, path === "/missing" ? 404 : 200);
				if (r.ok) assert.equal(r.headers.get("x-robots-tag"), "noindex");
				await r.body.cancel();
			}
			const post = (origin) =>
				get("/api/enquiry", {
					method: "POST",
					headers: { Origin: origin, "Content-Type": "application/json" },
					body: "{}",
				});
			assert.equal((await post("https://wrong.invalid")).status, 403);
			for (let i = 0; i < 11; i++)
				assert.equal((await post(SITE)).status, i < 10 ? 422 : 429);
			console.log("Worker origin, validation and SQLite throttle passed");
		} else {
			const r = await get("/night-owl.mp3", {
				headers: { Range: "bytes=400-599" },
			});
			assert.equal(r.status, 206);
			assert.equal((await r.arrayBuffer()).byteLength, 200);
			console.log("Worker audio range passed");
		}
	} finally {
		await worker.stop();
	}
}
