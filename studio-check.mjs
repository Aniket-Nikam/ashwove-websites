import assert from "node:assert/strict";
import { browser } from "./browser.mjs";

try {
	for (const width of [320, 360, 390, 430, 768, 1024, 1280, 1440]) {
		const phone = width <= 740;
		const page = await browser.newPage({
			viewport: { width, height: 844 },
			hasTouch: phone,
			reducedMotion: "reduce",
		});
		await page.goto("http://127.0.0.1:4330/#studio");
		await page.evaluate(() => document.fonts.ready);
		assert.equal(await page.locator(".plate .index .eyebrow").count(), 0);
		assert.equal(await page.locator(".plate h3").count(), 3);
		assert.equal(
			await page.locator("a, button").filter({ hasText: /[←-⇿]/u }).count(),
			0,
		);
		assert.equal(await page.locator("header .brief").innerText(), "Contact us");
		assert.equal(
			await page
				.locator(".plate .action")
				.filter({ hasText: "Explore website" })
				.count(),
			3,
		);
		assert.equal(
			await page.evaluate(() => document.documentElement.scrollWidth),
			width,
		);
		assert.equal(await page.locator(".growing").isVisible(), !phone);
		assert.equal(await page.locator(".shoot").first().isVisible(), phone);
		if (phone) {
			const phases = await page.locator(".phase").all();
			assert.equal(phases.length, 4);
			for (const phase of phases) {
				const toggle = phase.locator("summary");
				await toggle.evaluate((el) =>
					el.scrollIntoView({ block: "center", behavior: "instant" }),
				);
				const b = await toggle.boundingBox();
				assert.ok(b.height >= 44);
				assert.equal(
					await phase.evaluate((e) =>
						getComputedStyle(e).getPropertyValue("--sprout"),
					),
					"1",
				);
				await toggle.tap();
				await phase.locator("details[open] p").waitFor();
				const after = await toggle.boundingBox();
				assert.ok(Math.abs(after.y - b.y) < 1);
				assert.equal(
					await page.evaluate(() => document.documentElement.scrollWidth),
					width,
				);
				assert.ok(
					await phase.evaluate((el) => {
						const text = el.querySelector(":scope > p").getBoundingClientRect();
						const art = el.querySelector(".shoot").getBoundingClientRect();
						return (
							text.width >= innerWidth * 0.86 &&
							art.bottom <= text.top &&
							art.right <= innerWidth
						);
					}),
				);
			}
			await page.emulateMedia({ reducedMotion: "no-preference" });
			for (const phase of phases) {
				const growth = (portion) =>
					phase.evaluate(async (el, f) => {
						scrollBy({
							top: el.getBoundingClientRect().top - innerHeight * f,
							behavior: "instant",
						});
						await new Promise((resolve) =>
							requestAnimationFrame(() =>
								requestAnimationFrame(() => requestAnimationFrame(resolve)),
							),
						);
						return Number(getComputedStyle(el).getPropertyValue("--sprout"));
					}, portion);
				const start = await growth(0.78);
				assert.ok((await growth(0.36)) > start);
				assert.ok(Math.abs((await growth(0.78)) - start) < 0.02);
			}
		}
		console.log(width, "pass");
		await page.close();
	}
} finally {
	await browser.close();
}
