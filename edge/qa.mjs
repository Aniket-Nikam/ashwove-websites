import { browser } from "../browser.mjs";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
const dir = "review/launch";
mkdirSync(dir, { recursive: true });
const base = "http://127.0.0.1:4330";
try {
	const errors = [];
	for (const [width, height] of [
		[1440, 900],
		[1024, 768],
		[768, 1024],
		[390, 844],
		[320, 844],
	]) {
		const page = await browser.newPage({
			viewport: { width, height },
			reducedMotion: "reduce",
		});
		page.on("pageerror", (e) => errors.push(e.message));
		page.setDefaultTimeout(9000);
		const capture = async (key) => {
			await page.waitForTimeout(350);
			assert.ok(
				await page.evaluate(
					() => document.documentElement.scrollWidth <= innerWidth,
				),
				key,
			);
			await page.screenshot({
				path: dir + "/" + width + "-" + key + ".jpg",
				quality: 80,
			});
		};
		await page.goto(base);
		await page.evaluate(() => document.fonts.ready);
		await capture("home");
		await page.locator(".specimens button").nth(2).click();
		await page.locator(".offers button").nth(1).click();
		await page.locator("#fees .option").click();
		await page.locator('a[href="#start"]').last().click();
		await page.locator(".forward").click();
		assert.ok(await page.locator("#start input:invalid").count());
		for (const [key, value] of [
			["url", "example.com"],
			["goal", "Simpler visit planning"],
		])
			await page.fill("#brief-" + key, value);
		await page.click(".forward");
		await page.click(".forward");
		for (const [key, value] of [
			["business", "Fixture studio"],
			["country", "Canada"],
			["email", "qa@example.com"],
		])
			await page.fill("#brief-" + key, value);
		await page.click(".forward");
		await page.locator("#start h2").evaluate((e) => e.scrollIntoView());
		await capture("review");
		assert.match(await page.locator("#start").innerText(), /\$599/);
		assert.match(await page.locator("#start").innerText(), /\$59\/month/);
		if (width === 390) {
			let last,
				tries = 0;
			await page.route(base + "/", async (route) => {
				const input = route.request().postDataJSON();
				if (last) assert.deepEqual(input, last);
				last = input;
				assert.deepEqual(input.kept, [0, 2]);
				if (++tries === 1)
					return route.fulfill({ status: 201, json: { accepted: true } });
				if (tries === 2) return route.fulfill({ status: 503, json: {} });
				return route.continue();
			});
			for (let i = 0; i < 3; i++) {
				await page.click(".forward");
				await page
					.getByText(
						i === 2 ? /Received by Ashwove\. Reference/ : /couldn’t confirm/,
					)
					.first()
					.waitFor();
				await capture("attempt" + i);
			}
			console.log(await page.locator(".receipt").innerText());
		}
		console.log("form", width);
		await page.close();
	}
	const p = await browser.newPage();
	for (const [port, paths] of [
		[4313, ["", "player.html", "design.html"]],
		[4312, ["", "appointments", "treatments", "studio", "colour-atelier"]],
		[
			4315,
			[
				"",
				"programmes/",
				"learning-spaces/",
				"about/",
				"privacy/",
				"plan-a-visit/",
			],
		],
	]) {
		for (const path of paths) {
			const r = await p.goto("http://127.0.0.1:" + port + "/" + path, {
				waitUntil: "domcontentloaded",
			});
			assert.equal(r.status(), 200, path);
			await p
				.locator("h1")
				.first()
				.waitFor({ state: "attached", timeout: 4000 });
			console.log(port, path, await p.title());
		}
	}
	assert.deepEqual(errors, []);
} finally {
	await browser.close();
}
