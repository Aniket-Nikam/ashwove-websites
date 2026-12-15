import { browser } from "./browser.mjs";
import assert from "node:assert/strict";
const url = "http://127.0.0.1:4310/";
try {
	const off = await browser.newPage({ javaScriptEnabled: false });
	await off.goto(url, { timeout: 10000 });
	assert.match(await off.locator("body").innerText(), /enable JavaScript/);
	await off.close();
	const p = await browser.newPage({ viewport: { width: 1280, height: 800 } });
	p.setDefaultTimeout(12000);
	await p.route("**/assets/*.js", (r) => r.abort());
	await p.goto(url);
	await p.waitForSelector("[role=alert]");
	await p.unroute("**/assets/*.js");
	await p.route("**/art/l/garden-desktop.webp", (r) => r.abort());
	await p.goto(url + "?retry#little-rill");
	assert.equal(await p.locator("input[type=range]").count(), 0);
	assert.equal(await p.locator("meta[name=description]").count(), 1);
	assert.doesNotMatch(await p.locator("body").innerText(), /enable JavaScript/);
	console.log("fallback, script failure, metadata");

	await p.locator("#little-rill .action").click();
	await p.waitForSelector(".failure");
	assert.equal(await p.locator(".return").count(), 0);
	await p.unroute("**/art/l/garden-desktop.webp");
	await p.getByText("Retry", { exact: true }).click();
	await p.waitForSelector("dialog[data-state=open]");
	await p.locator(".return").click();
	await p.waitForSelector("dialog", { state: "detached" });
	await p.goto(url + "#vellum");
	await p.route("**/ready/*", async (r) => {
		await new Promise((resolve) => setTimeout(resolve, 700));
		await r.continue();
	});
	await p.locator("#vellum .action").evaluate((b) => {
		b.click();
		b.click();
	});
	await p.waitForSelector("dialog[data-state=loading]");
	assert.equal(await p.locator("iframe[inert]").count(), 1);
	assert.equal(await p.locator(".return").count(), 0);
	await p.waitForSelector("dialog[data-state=entering]");
	await p.setViewportSize({ width: 320, height: 844 });
	await p.waitForSelector("dialog[data-state=open]");
	await p.waitForTimeout(350);
	const f = await p.locator("iframe").boundingBox(),
		b = await p.locator(".return").boundingBox();
	assert.ok(
		f.y + f.height <= b.y && b.y + b.height <= 844 && b.x + b.width <= 320,
	);
	await p.locator(".return").click();
	await p.waitForSelector("dialog", { state: "detached" });
	assert.ok(
		await p
			.locator("#vellum .action")
			.evaluate(
				(el) =>
					el === document.activeElement &&
					el.getBoundingClientRect().top > 74 &&
					el.getBoundingClientRect().bottom <= innerHeight,
			),
	);
	console.log(
		"failed asset, delayed double click, resize and focus restoration",
	);
	await p.goto(url + "#start");
	assert.equal(
		await p.locator("form input:not([id]),form textarea:not([id])").count(),
		0,
	);
	await p.fill("#goal", "Book a visit");
	await p.getByText("Continue →").click();
	await p.getByText("Up to 8", { exact: true }).last().click();
	await p.getByText("← Back").click();
	await p.getByText("Improvements", { exact: true }).click();
	assert.equal(await p.locator("#url").count(), 1);
	await p.getByText("Redesign", { exact: true }).click();
	await p.getByText("Continue →").click();
	assert.match(await p.locator(".scope").innerText(), /999/);
	await p.keyboard.press("Tab");
	assert.ok(
		await p.evaluate(() => document.activeElement.matches(":focus-visible")),
	);
	console.log("320 package persistence and keyboard");
} finally {
	await browser.close();
}
