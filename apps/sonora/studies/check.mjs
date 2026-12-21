import { start } from "../browser.mjs";
import { mkdir, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
const base = process.env.STUDY_URL || "http://127.0.0.1:5198";
await mkdir("evidence", { recursive: true });
const report = [];
for (const engine of (process.argv[2] || "chromium,webkit,firefox").split(
	",",
)) {
	const b = await start(engine);
	try {
		for (const [id, num, sound] of [
			["a", 6, "#riff"],
			["b", 25, "#hear"],
			["c", 7, "#hats"],
		]) {
			const entry = { engine, id, errors: [] };
			report.push(entry);
			const p = await b.newPage({
				viewport: { width: 1440, height: 900 },
				reducedMotion: "reduce",
				hasTouch: true,
			});
			p.setDefaultTimeout(8000);
			p.on("pageerror", (e) => entry.errors.push(e.message));
			p.on("request", (r) => {
				if (
					!r.url().startsWith(base) &&
					!r.url().startsWith("blob:") &&
					!r.url().startsWith("data:")
				)
					entry.errors.push(r.url());
			});
			try {
				await p.addInitScript(() => {
					window.sounds = [];
					if (typeof AudioContext === "function") {
						const C = AudioContext;
						window.AudioContext = class extends C {
							constructor(...a) {
								super(...a);
								const bus = this.createGain(),
									meter = this.createAnalyser();
								bus.connect(super.destination);
								bus.connect(meter);
								Object.defineProperty(this, "destination", { value: bus });
								const arr = new Float32Array(2048);
								window.high = 0;
								setInterval(() => {
									meter.getFloatTimeDomainData(arr);
									window.high = Math.max(window.high, ...arr);
								}, 30);
							}
						};
					} else {
						const original = HTMLMediaElement.prototype.play;
						HTMLMediaElement.prototype.play = function () {
							sounds.push(this);
							return original.apply(this);
						};
					}
				});
				await p.goto(base + "/" + id + "/", { waitUntil: "load" });
				if (id === "b") await p.waitForSelector("#theatre canvas");
				await p.click(sound);
				await p.waitForTimeout(1150);
				entry.audio = await p.evaluate(() => ({
					webAudio: typeof AudioContext === "function",
					peak: window.high,
					media: sounds.map((a) => [a.currentTime, a.error?.message]),
				}));
				await p.click(".audio");
				assert.equal(await p.getAttribute(".audio", "aria-pressed"), "true");
				await p.click(".audio");
				await p.evaluate(() =>
					document
						.querySelector("#play")
						.scrollIntoView({ behavior: "instant" }),
				);
				await p.waitForSelector(".hits button");
				await p.waitForTimeout(600);
				const targets = p.locator(".hits button");
				assert.equal(await targets.count(), num);
				entry.visual = (await p.locator(".mesh canvas").count())
					? "3d"
					: "lite";
				if (engine === "chromium") {
					for (let i = 0; i < num; i++) {
						const t = targets.nth(i);
						await t.press("Enter");
						assert(
							(await p.innerText("output")).startsWith(
								(await t.getAttribute("aria-label")).split(" ")[0],
							),
						);
					}
					entry.notes = num;
					if (id === "a") {
						await p.click("#drive");
						assert.equal(
							await p.getAttribute("#drive", "aria-pressed"),
							"true",
						);
						await p.click("#repeat");
					}
					if (id === "b") {
						await p.click("#pedal");
						assert.equal(
							await p.getAttribute("#pedal", "aria-pressed"),
							"true",
						);
						await p.keyboard.press("d");
						await p.click("#pedal");
						await p.click("#again");
					}
					if (id === "c") {
						await p.click("#reset");
						for (const k of "adsd") await p.keyboard.press(k);
						assert.match(await p.innerText("output"), /got it/);
						await p.click("#demo");
					}
					await p.addScriptTag({ path: "../node_modules/axe-core/axe.min.js" });
					entry.axe = await p.evaluate(async () => {
						const r = await axe.run({
							runOnly: {
								type: "tag",
								values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"],
							},
						});
						return r.violations.map((v) => [
							v.id,
							v.nodes.map((n) => n.target[0]).slice(0, 5),
						]);
					});
				}
				await p.keyboard.press("Escape");
				await p.evaluate(() =>
					document
						.querySelector("#programmes")
						.scrollIntoView({ behavior: "instant" }),
				);
				if (id === "b") await p.locator(".choices button").nth(1).click();
				else await p.locator("summary").nth(1).click();
				await p.locator("#programmes [data-trial]:visible").last().click();
				await p.waitForSelector("dialog[open]");
				entry.chosen = await p.inputValue("[name=instrument]");
				await p.click("form button");
				assert(await p.locator("input:invalid").count());
				await p.locator("input[required]").first().fill("Alex Example");
				await p.locator("input[type=email]").fill("alex@example.com");
				if (engine === "chromium")
					await p.screenshot({ path: "evidence/" + id + "-trial.png" });
				await p.click("form button");
				assert(await p.isVisible("dialog [role=status]"));
				await p.click("dialog button[aria-label=Close]");
				await p.setViewportSize({ width: 320, height: 844 });
				await p.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
				await p.waitForTimeout(350);
				await p.tap(id === "a" ? "#menu" : id === "b" ? "#index" : "#burger");
				await p.tap('nav a[href="#programmes"]');
				await p.waitForTimeout(450);
				assert(p.url().endsWith("#programmes"));
				await p.evaluate(() =>
					document
						.querySelector("#play")
						.scrollIntoView({ behavior: "instant" }),
				);
				await p.waitForTimeout(300);
				await targets.first().tap();
				entry.mobile = await p.innerText("output");
				assert(
					await p.evaluate(
						() => document.documentElement.scrollWidth <= innerWidth,
					),
				);
				assert(!entry.errors.length);
				assert(
					entry.audio.webAudio
						? entry.audio.peak > 0.0001
						: entry.audio.media.some(([time, error]) => time > 0 && !error),
				);
				assert(!entry.mobile.includes("unavailable"));
				assert(!entry.axe?.length);
				entry.result = "passed";
			} catch (e) {
				entry.result = String(e).slice(0, 260);
			}
			console.log(JSON.stringify(entry));
			await p.close();
		}
	} finally {
		await b.close();
		await writeFile(
			"evidence/check-" + engine + ".json",
			JSON.stringify(
				report.filter((r) => r.engine === engine),
				null,
				2,
			),
		);
	}
}
if (report.some((r) => r.result !== "passed")) process.exitCode = 1;
