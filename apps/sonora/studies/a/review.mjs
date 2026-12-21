// Run from studies with node a/review.mjs against the local production preview.
import { start } from "../../browser.mjs";
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";

const base = (process.env.STUDY_URL || "http://127.0.0.1:5198") + "/a/";
await mkdir("evidence", { recursive: true });
const results = [];
for (const engine of (process.argv[2] || "chromium,webkit,firefox").split(
	",",
)) {
	const b = await start(engine);
	const entry = { engine, errors: [] };
	results.push(entry);
	try {
		const p = await b.newPage({
			viewport: { width: 1440, height: 900 },
			hasTouch: true,
		});
		p.setDefaultTimeout(10000);
		p.on("pageerror", (e) => entry.errors.push(e.message));
		p.on("request", (r) => {
			if (
				!/^(blob:|data:)/.test(r.url()) &&
				new URL(r.url()).origin !== new URL(base).origin
			)
				entry.errors.push(r.url());
		});
		const snap = async (name) => {
			if (engine === "chromium")
				await p.screenshot({ path: "evidence/a-" + name + ".png" });
		};
		const view = async (id) => {
			await p.evaluate(
				(id) =>
					document.querySelector(id).scrollIntoView({ behavior: "instant" }),
				id,
			);
			await p.waitForTimeout(280);
		};
		await p.goto(base, { waitUntil: "networkidle" });
		await p.waitForTimeout(700);
		entry.entryJS = await p.evaluate(() =>
			performance
				.getEntriesByType("resource")
				.filter((i) => i.name.endsWith(".js"))
				.reduce((sum, i) => sum + i.decodedBodySize, 0),
		);
		assert(entry.entryJS < 30000 && (await p.locator("canvas").count()) === 0);
		await p.evaluate(() => {
			window.notes = [];
			new MutationObserver(() => {
				window.notes.push([
					performance.now(),
					document.querySelector("output").textContent,
				]);
			}).observe(document.querySelector("output"), { childList: true });
		});
		const reset = () =>
			p.evaluate(() => {
				window.notes = [];
			});
		const notes = () => p.evaluate(() => window.notes);
		const gaps = async () => {
			const n = await notes();
			return n.slice(1).map(([t], j) => Math.round(t - n[j][0]));
		};
		const idle = () =>
			p.waitForFunction(() => !document.querySelector("button.playing"));
		await p.click("#riff");
		await p.waitForTimeout(150);
		await snap("attack");
		await idle();
		assert.equal((await notes()).length, 4);
		await view("#approach");
		await reset();
		await p.click("#turntable");
		await p.waitForTimeout(420);
		assert.equal(await p.getAttribute("#straight", "aria-pressed"), "true");
		await p.click("#turntable");
		await idle();
		await reset();
		await p.click("#straight");
		await idle();
		entry.even = await gaps();
		await reset();
		await p.click("#late");
		await p.waitForTimeout(440);
		const offset = await p.evaluate(() => {
			const d = document.querySelector(".vinyl").getBoundingClientRect();
			const c = document.querySelector(".label circle").getBoundingClientRect();
			return Math.hypot(
				d.x + d.width / 2 - c.x - c.width / 2,
				d.y + d.height / 2 - c.y - c.height / 2,
			);
		});
		entry.spindle = Math.round(offset);
		assert(offset < 4);
		await snap("pause");
		await idle();
		entry.pause = await gaps();
		assert.equal(entry.pause.length, 3);
		assert(entry.pause[2] > entry.even[2] + 140);
		await view("#play");
		await p.waitForSelector(".hits button");
		assert.equal(await p.locator(".hits button").count(), 6);
		assert(await p.isDisabled("#replay"));
		await p.click("#repeat");
		await p.keyboard.press("Escape");
		assert(await p.isDisabled("#replay"));
		await reset();
		for (const [k, ms] of [
			["a", 185],
			["d", 300],
			["g", 620],
			["d", 80],
		]) {
			await p.keyboard.press(k);
			await p.waitForTimeout(ms);
		}
		entry.original = await gaps();
		const first = (await notes()).map((n) => n[1]);
		assert.deepEqual(first, ["E2", "D3", "B3", "D3"]);
		assert.equal(await p.locator(".autograph .ghost").count(), 0);
		await snap("signature");
		await reset();
		await p.click("#replay");
		await idle();
		entry.replay = await gaps();
		assert.deepEqual(
			(await notes()).map((n) => n[1]),
			first,
		);
		assert(entry.replay.every((g, i) => Math.abs(g - entry.original[i]) < 220));
		if (await p.isVisible("#drive")) {
			await p.click("#drive");
			assert.equal(await p.getAttribute("#drive", "aria-pressed"), "true");
		}
		await view("#programmes");
		for (const [i, art, name] of [
			[1, "keys", "Piano"],
			[2, "snare", "Drums"],
			[0, "pickup", "Electric guitar"],
		]) {
			await p.locator("summary").nth(i).click();
			await p.waitForSelector(".print .selected." + art);
			await p.waitForTimeout(480);
			await snap(art);
			await p.locator("details[open] button").click();
			assert.equal(await p.inputValue("[name=instrument]"), name);
			if (i === 1) {
				await p.fill("input[required]", "Alex Example");
				await p.fill("input[type=email]", "alex@example.com");
				await p.waitForTimeout(470);
				await snap("trial");
				await p.click("form button");
				assert(await p.isVisible("dialog [role=status]"));
			}
			await p.keyboard.press("Escape");
		}
		if (engine === "chromium") {
			await p.addScriptTag({ path: "../node_modules/axe-core/axe.min.js" });
			entry.axe = await p.evaluate(async () =>
				(
					await axe.run({
						runOnly: {
							type: "tag",
							values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"],
						},
					})
				).violations.map((v) => [v.id, v.nodes[0].target]),
			);
			assert(!entry.axe.length);
		}
		await p.emulateMedia({ reducedMotion: "reduce" });
		await p.setViewportSize({ width: 320, height: 844 });
		await view("#top");
		await p.tap("#menu");
		await p.tap("nav a[href='#approach']");
		await p.tap("#late");
		assert.equal(
			await p.evaluate(
				() => document.querySelector(".label").getAnimations().length,
			),
			0,
		);
		await p.keyboard.press("Escape");
		await view("#play");
		await p.locator(".hits button").nth(1).tap();
		assert.match(await p.innerText("output"), /^A2/);
		assert(await p.evaluate(() => document.body.scrollWidth <= innerWidth));
		assert.deepEqual(entry.errors, []);
		entry.result = "passed";
	} catch (e) {
		entry.result = String(e).slice(0, 350);
		process.exitCode = 1;
	} finally {
		await b.close();
		console.log(entry);
		await writeFile("evidence/a-review.json", JSON.stringify(results, null, 2));
	}
}
