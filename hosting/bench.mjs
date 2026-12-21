import { browser } from "../browser.mjs";
import { join } from "node:path";
import { existsSync } from "node:fs";
const dir = process.argv[2] + "/public";
const pg = await browser.newPage({
	viewport: { width: 390, height: 844 },
	deviceScaleFactor: 3,
	isMobile: true,
	hasTouch: true,
});
await pg.route("**/*", (r) => {
	let p = join(dir, new URL(r.request().url()).pathname);
	if (p.endsWith("\\") || p.endsWith("/")) p += "index.html";
	return existsSync(p) ? r.fulfill({ path: p }) : r.fulfill({ status: 404 });
});
await pg.goto("https://ashwove.example/");
await pg.waitForSelector(".sun");
await pg.evaluate(() => document.fonts.ready);
const c = await pg.context().newCDPSession(pg);
await c.send("Performance.enable");
const metrics = async () =>
	Object.fromEntries(
		(await c.send("Performance.getMetrics")).metrics.map((x) => [
			x.name,
			x.value,
		]),
	);
for (let run = 0; run < 2; run++) {
	const a = await metrics();
	const x = await pg.evaluate(async () => {
		let t = [];
		for (let i = 0; i <= 100; i++) {
			await new Promise((r) =>
				requestAnimationFrame((n) => {
					t.push(n);
					r();
				}),
			);
			scrollTo({ top: Math.min(i, 100 - i) * 16, behavior: "instant" });
		}
		return [
			document.querySelector(".habitat").querySelectorAll("*").length,
			document.querySelector(".sun").currentSrc,
			t.at(-1) - t[0],
			t
				.slice(1)
				.map((v, i) => v - t[i])
				.sort((a, b) => a - b)[94],
		];
	});
	const b = await metrics();
	console.log(
		x,
		"style ms",
		Math.round(1000 * (b.RecalcStyleDuration - a.RecalcStyleDuration)),
		"script ms",
		Math.round(1000 * (b.ScriptDuration - a.ScriptDuration)),
	);
}
await browser.close();
