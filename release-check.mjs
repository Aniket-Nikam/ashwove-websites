import assert from "node:assert/strict";
import { browser } from "./browser.mjs";
import { readdirSync } from "node:fs";
const base = "http://127.0.0.1:4320/";
const ids = ["frequency", "vellum", "little-rill"];
const errors = [];
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.setDefaultTimeout(15000);
page.on("pageerror", (e) => errors.push(e.message));
try {
	for (const [url, status] of [
		["", 200],
		...ids.map((id) => ["work/" + id, 200]),
		["no-page", 404],
		["work/unknown", 404],
		["night/identity.html", 404],
		["night/icon.svg", 200],
		["night/share.jpg", 200],
		["art/f/unlisted.webp", 404],
	]) {
		const r = await page.request.get(base + url);
		assert.equal(r.status(), status, url);
		assert.equal(r.headers()["x-robots-tag"], "noindex");
		assert.ok(
			r.headers()["content-security-policy"].includes("frame-ancestors 'none'"),
		);
	}
	assert.ok(
		!readdirSync("dist", { recursive: true }).some((s) =>
			s.match(/studies|identity|\.map$/),
		),
	);
	await page.goto(base);
	await page.evaluate(() => document.fonts.ready);
	assert.deepEqual(
		await page.locator(".plate").evaluateAll((list) => list.map((n) => n.id)),
		ids,
	);
	assert.equal(await page.locator("main h1").count(), 1);
	assert.equal(await page.locator("img:not([alt])").count(), 0);
	assert.deepEqual(
		await page.evaluate(() =>
			[...document.querySelectorAll("a,button,input,select,summary")]
				.filter(
					(n) =>
						!(
							n.textContent.trim() ||
							n.getAttribute("aria-label") ||
							n.querySelector('img[alt]:not([alt=""])') ||
							n.labels?.length
						),
				)
				.map((n) => n.outerHTML),
		),
		[],
	);
	assert.equal(
		await page.evaluate(
			() =>
				new Set([...document.querySelectorAll("[id]")].map((n) => n.id))
					.size === document.querySelectorAll("[id]").length,
		),
		true,
	);
	await page.keyboard.press("Tab");
	assert.ok(await page.locator(".skip:focus-visible").count());
	await page.keyboard.press("Enter");
	await page.waitForTimeout(1000);
	assert.equal(new URL(page.url()).hash, "#work");
	console.log("headers, routes, build, landmarks, labels, skip link pass");
	for (const id of ids) {
		const path = base + "work/" + id;
		await page.goto(base + "#" + id);
		await page
			.locator("#" + id + " .choices a")
			.last()
			.click();
		await page.waitForURL(path);
		await page.locator("#" + id + " .action").evaluate((el) => {
			el.click();
			el.click();
		});
		await page.waitForSelector("dialog[data-state=entering]");
		await page.setViewportSize({ width: 1024, height: 768 });
		await page.waitForSelector("dialog[data-state=open]");
		assert.equal(await page.locator("iframe").count(), 1);
		if (id === "vellum")
			assert.equal(
				await page
					.frames()[1]
					.locator(".lens")
					.evaluate((el) => getComputedStyle(el).clipPath),
				"none",
			);
		await page.waitForTimeout(320);
		await page.locator(".return").evaluate((el) => {
			el.click();
			el.click();
		});
		await page.waitForSelector("dialog[data-state=leaving]");
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.waitForSelector("dialog", { state: "detached" });
		assert.equal(page.url(), path);
		assert.equal(await page.locator(".action:focus").count(), 1);
		assert.equal(
			await page.locator(".flight,.crossing,.daylight,.viewing,iframe").count(),
			0,
		);
		console.log(
			id,
			"case link, double clicks, resize both ways, restored focus pass",
		);
	}
	const phone = await browser.newPage({
		viewport: { width: 320, height: 844 },
		hasTouch: true,
		isMobile: true,
		reducedMotion: "reduce",
	});
	phone.setDefaultTimeout(15000);
	phone.on("pageerror", (e) => errors.push(e.message));
	for (const id of ids) {
		await phone.goto(base + "#explore-" + id);
		const control = phone.getByRole("button", { name: "Back to Ashwove" });
		await control.waitFor();
		const b = await control.boundingBox();
		assert.ok(b.x >= 0 && b.x + b.width <= 321 && b.height >= 44);
		assert.ok((await phone.locator("iframe").boundingBox()).height <= b.y);
		await control.tap();
		await phone.waitForSelector("dialog", { state: "detached" });
		assert.equal(new URL(phone.url()).hash, "#" + id);
		assert.equal(await phone.locator(".action:focus").count(), 1);
		console.log(id, "320px direct entry and touch return pass");
	}
	await phone.close();
	await page.goto(base + "#work");
	await page.route("**/arrival.js", (route) => route.abort());
	await page.route("http://127.0.0.1:4313/", (route) =>
		route.fulfill({ contentType: "text/html", body: "<p>Adapter missing</p>" }),
	);
	await page.locator(".action").first().click();
	await page.waitForSelector(".waiting");
	await page.waitForSelector("[data-state=error]");
	await page.waitForSelector(".failure button:focus");
	await page.keyboard.press("Escape");
	await page.waitForSelector("dialog", { state: "detached" });
	assert.deepEqual(errors, []);
	console.log("bounded readiness, error focus and escape pass");
} finally {
	await browser.close();
}
