// Read-only production smoke test. No reviewer credentials or enquiry dispatch.
import assert from "node:assert/strict";
import { browser } from "../browser.mjs";

const base = "https://ashwove.netlify.app";
try {
	for (const width of [1440, 390]) {
		const page = await browser.newPage({
			viewport: { width, height: width === 390 ? 844 : 900 },
			reducedMotion: "reduce",
		});
		page.setDefaultTimeout(15000);
		// Reproduce privacy browsers that suppress the referring URL.
		if (width === 390)
			await page.route(base + "/", async (route) => {
				const response = await route.fetch();
				await route.fulfill({
					response,
					headers: { ...response.headers(), "referrer-policy": "no-referrer" },
				});
			});
		const response = await page.goto(base);
		assert.equal(response.status(), 200);
		assert.ok(!response.headers()["www-authenticate"]);
		const menu = page.locator('[aria-controls="menu"]');
		await page.locator("header").waitFor();
		if (await menu.isVisible()) await menu.click();
		await page.locator('#menu a[href="#work"]').click();
		for (const id of ["frequency", "vellum", "little-rill"]) {
			const project = page.locator("#" + id);
			await project.locator(".action").click();
			await page.locator(".bloomTrack").waitFor();
			await page.waitForSelector("dialog[data-state=open]");
			const frame = await (
				await page.locator("dialog iframe").elementHandle()
			).contentFrame();
			assert.ok(frame.url().startsWith(base + "/projects/" + id + "/"));
			if (width === 390)
				assert.equal(await frame.evaluate(() => document.referrer), "");
			if (id === "little-rill") {
				if (width === 390) await frame.locator(".menu-toggle").click();
				await frame.locator('a[href*="plan-a-visit"]:visible').first().click();
				await frame.waitForSelector("#visit-form");
				assert.equal(
					await frame
						.locator("#visit-form")
						.getAttribute("data-visit-endpoint"),
					"/projects/little-rill/sample-visit",
				);
			}
			assert.equal(await page.locator("dialog").count(), 1);
			await page.locator(".return").click();
			await page.waitForSelector("dialog", { state: "detached" });
			assert.equal(new URL(page.url()).hash, "#" + id);
			await project.getByText("View case study").click();
			await page.waitForURL(base + "/work/" + id);
			await page.locator(".caseReturn").click();
			await page.waitForURL(base + "/#" + id);
		}
		await page.locator("header .brief").click();
		await page.waitForURL(base + "/#start");
		await page.locator(".forward").click();
		assert.ok(await page.locator("#start input:invalid").count());
		await page.close();
		console.log(
			width,
			"navigation, case studies, portfolio and validation passed",
		);
	}
	const page = await browser.newPage();
	let release;
	const stalled = new Promise((resolve) => {
		release = resolve;
	});
	let intercepted = false;
	await page.route(base + "/art/l/garden-desktop.webp", async (route) => {
		intercepted = true;
		await stalled;
		await route.continue();
	});
	try {
		await page.goto(base + "/#little-rill", { waitUntil: "domcontentloaded" });
		await page.locator("#little-rill .action").click();
		await page.waitForSelector("dialog[data-state=open]", { timeout: 12000 });
		assert.ok(intercepted);
		await page
			.frameLocator("dialog iframe")
			.locator(".paper-theatre[data-ready=true]")
			.waitFor();
		console.log("Live garden opened despite stalled studio artwork");
	} finally {
		release();
		await page.unrouteAll({ behavior: "wait" });
	}
} finally {
	await browser.close();
}
