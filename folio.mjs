import { browser } from "./browser.mjs";
import assert from "node:assert/strict";
const url = "http://127.0.0.1:4310/";
try {
	for (const width of [1440, 390, 320]) {
		const p = await browser.newPage({
			viewport: { width, height: width === 1440 ? 900 : 844 },
		});
		p.setDefaultTimeout(10000);
		const errors = [];
		p.on("pageerror", (e) => errors.push(e.message));
		p.on("console", (m) => {
			if (m.type() === "error") errors.push(m.text());
		});
		await p.goto(url);
		await p.evaluate(() => document.fonts.ready);
		const initial = await p.locator(".concertina").boundingBox();
		for (const id of ["frequency", "vellum", "little-rill"]) {
			const a = p.locator('.concertina [href="#' + id + '"]');
			await a.focus();
			await p.keyboard.press("Enter");
			await p.waitForURL(url + "#" + id);
			await p.waitForTimeout(220);
			assert.ok(await p.locator("#" + id + " .source").isVisible());
			await p.evaluate(() => scrollTo(0, 0));
			await p.waitForTimeout(160);
			assert.deepEqual(await p.locator(".concertina").boundingBox(), initial);
		}
		await p.locator(".scroll").click();
		await p.waitForTimeout(300);
		assert.ok(await p.locator("#frequency .source").isVisible());
		await p.fill("#goal", "Keep my booking calendar");
		const clock = await p.evaluate(() => performance.timeOrigin);
		await p.locator("#vellum .actions a").last().click();
		await p.waitForURL(url + "work/vellum");
		assert.equal(await p.evaluate(() => performance.timeOrigin), clock);
		await p.getByText("← Back to selected work").click();
		await p.waitForURL(url + "#vellum");
		assert.equal(await p.inputValue("#goal"), "Keep my booking calendar");
		assert.equal(await p.evaluate(() => performance.timeOrigin), clock);
		await p.emulateMedia({ reducedMotion: "reduce" });
		await p.evaluate(() => scrollTo(0, 0));
		await p.waitForTimeout(400);
		assert.ok(await p.locator(".concertina a").first().isVisible());
		assert.ok(await p.locator("#frequency .source").isVisible());
		assert.deepEqual(errors, []);
		console.log(
			width,
			"fold links, reverse, case document identity, form, reduced motion",
		);
		await p.close();
	}
} finally {
	await browser.close();
}
