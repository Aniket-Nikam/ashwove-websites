import { start } from "../browser.mjs";
import { mkdir, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
const url = process.env.STUDY_URL || "http://127.0.0.1:5198";
const browser = await start();
await mkdir("evidence", { recursive: true });
const results = [];
try {
	for (const id of "acb") {
		const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
		p.setDefaultTimeout(15000);
		const errors = [];
		p.on("pageerror", (e) => errors.push(e.message));
		await p.addInitScript(() => {
			window.framesDrawn = 0;
			window.calls = 0;
			window.keys = [];
			const gl = WebGL2RenderingContext.prototype;
			for (const key of [
				"drawElements",
				"drawArrays",
				"drawElementsInstanced",
				"drawArraysInstanced",
			]) {
				const draw = gl[key];
				gl[key] = function (...args) {
					if (this.canvas.closest(".mesh")) {
						window.calls++;
						if (key.includes("Instanced")) window.keys.push(args.at(-1));
						if (!window.counted) {
							window.counted = true;
							window.framesDrawn++;
							requestAnimationFrame(() => (window.counted = false));
						}
					}
					return draw.apply(this, args);
				};
			}
		});
		await p.goto(url + "/" + id + "/", { waitUntil: "networkidle" });
		await p.waitForTimeout(500);
		const result = await p.evaluate(() => ({
			path: location.pathname,
			jsBytes: performance
				.getEntriesByType("resource")
				.filter((i) => i.name.endsWith(".js"))
				.reduce((n, r) => n + r.decodedBodySize, 0),
			initialCanvas: !!document.querySelector("canvas"),
			initialFrames: window.framesDrawn,
		}));
		if (id !== "b") assert(!result.initialCanvas && result.jsBytes < 30000);
		if (id === "b") {
			await p.waitForSelector("canvas");
			await p.evaluate(() => {
				window.grand = document.querySelector("canvas");
				window.keys = [];
			});
			await p.evaluate(() =>
				scrollTo({ top: innerHeight * 0.7, behavior: "instant" }),
			);
			await p.waitForTimeout(750);
			await p.screenshot({ path: "evidence/b1440-zoom.png" });
		}
		await p.evaluate(() =>
			document.querySelector("#play").scrollIntoView({ behavior: "instant" }),
		);
		await p.waitForSelector(".mesh canvas");
		await p.waitForSelector(".hits button");
		await p.waitForTimeout(800);
		const calls = await p.evaluate(() => window.calls);
		await p.waitForTimeout(1000);
		result.idleCalls = (await p.evaluate(() => window.calls)) - calls;
		assert.equal(result.idleCalls, 0);
		if (id === "b") {
			assert(
				await p.evaluate(
					() =>
						window.grand === document.querySelector("canvas") &&
						document.querySelectorAll("canvas").length === 1,
				),
			);
			result.keyBatches = await p.evaluate(() =>
				Array.from(new Set(window.keys)),
			);
			assert.deepEqual(result.keyBatches.sort(), [36, 52]);
			const key = (j) => p.locator(".hits button").nth(j);
			await p.click("#restart");
			await key(2).click();
			assert.match(await p.innerText("#instruction"), /Try C/);
			await p.keyboard.down("a");
			await p.waitForTimeout(280);
			await p.screenshot({ path: "evidence/b1440-held.png" });
			await p.keyboard.up("a");
			assert.equal(await p.locator(".tone.past").count(), 1);
			await key(0).click();
			assert.match(await p.innerText("#instruction"), /Play G/);
			for (const k of "gghh") await p.keyboard.press(k);
			assert.match(await p.innerText("#instruction"), /two beats/);
			await p.keyboard.press("g");
			assert.equal(await p.innerText("#verse"), "Second phrase");
			for (const k of "ffddssa") await p.keyboard.press(k);
			assert.equal(await p.innerText("#verse"), "Complete");
			await p.click("#free");
			await p.keyboard.press("d");
			assert.equal(await p.locator(".hits .cue").count(), 0);
			await p.click("#restart");
			await p.click("#again");
			await p.waitForFunction(
				() => document.querySelector("#verse").textContent === "Second phrase",
			);
			await p.waitForFunction(
				() =>
					document.querySelector("#again").textContent === "Hear the melody",
			);
			assert.match(await p.innerText("#instruction"), /Play C/);
			await p.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
			await p.waitForTimeout(600);
			assert(
				await p.evaluate(
					() =>
						window.grand === document.querySelector("canvas") &&
						document.querySelector("#theatre").inert,
				),
			);
			await p.setViewportSize({ width: 390, height: 844 });
			await p.click(".descend");
			await p.waitForSelector(".ready .cue");
			await p.locator(".cue").first().click();
			assert.equal(await p.locator(".tone.past").count(), 1);
			result.melody = "14 notes, replay, free play, reverse, phone";
		}
		assert.deepEqual(errors, []);
		console.log(result);
		results.push(result);
		await p.close();
	}
} finally {
	await browser.close();
	await writeFile(
		"evidence/performance.json",
		JSON.stringify(results, null, 2),
	);
}
