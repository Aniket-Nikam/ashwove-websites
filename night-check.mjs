import { browser } from "./browser.mjs";
import assert from "node:assert/strict";
const viewport = process.argv.includes("--phone")
	? { width: 390, height: 844 }
	: { width: 1440, height: 900 };
const p = await browser.newPage({ viewport });
p.setDefaultTimeout(14000);
const base = "http://127.0.0.1:4330/";
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
const wait = (ms) => p.waitForTimeout(ms);
const opened = () => p.waitForSelector("[data-state=open]");
const closed = async () => {
	await p.waitForSelector("dialog", { state: "detached" });
	assert.equal(
		await p.locator(".flight,.crossing,.daylight,iframe,.viewing").count(),
		0,
	);
};
let active = 0;
const enter = () => p.locator(".action").nth(active).click();
const back = () => p.locator(".bar button").click();
const original = () => p.evaluate(() => scrollY);
try {
	await p.goto(base + "#work");
	await p.evaluate(() => document.fonts.ready);
	await wait(500);
	if (process.argv.includes("--perf")) {
		await p.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
		await wait(400);
		const measure = async () =>
			p.evaluate(async () => {
				const start = performance.now(),
					samples = [];
				let t = start;
				const y = document.querySelector("#start").offsetTop;
				while (t - start < 6000) {
					const now = await new Promise(requestAnimationFrame);
					samples.push(now - t);
					t = now;
					scrollTo({
						top: y * (1 - Math.cos(((t - start) / 3000) * Math.PI)) * 0.5,
						behavior: "instant",
					});
				}
				samples.sort((a, b) => a - b);
				return [
					samples.length,
					...[0.5, 0.95, 1].map((v) =>
						Number(samples[Math.floor((samples.length - 1) * v)].toFixed(2)),
					),
					samples.filter((v) => v > 50).length,
				];
			});
		console.log(viewport, "scroll count median p95 max >50", await measure());
		await p.evaluate(() =>
			scrollTo({
				top: document.querySelector("#work").offsetTop,
				behavior: "instant",
			}),
		);
		await wait(450);
		await p.evaluate(() => {
			window.runs = {};
			let previous = 0;
			function draw(t) {
				const d = document.querySelector("dialog");
				const state = d?.dataset.state;
				if (d && ["entering", "leaving"].includes(state)) {
					const key = d.dataset.project + "-" + state;
					window.runs[key] ??= [];
					window.runs[key].push(t - previous);
				}
				previous = t;
				requestAnimationFrame(draw);
			}
			requestAnimationFrame(draw);
		});
		for (let i = 0; i < 3; i++) {
			active = i;
			await p
				.locator(".plate")
				.nth(i)
				.evaluate((el) =>
					el.scrollIntoView({ block: "center", behavior: "instant" }),
				);
			await wait(500);
			for (let j = 0; j < 2; j++) {
				await enter();
				await opened();
				await wait(460);
				await back();
				await closed();
				await wait(260);
			}
		}
		console.log(
			await p.evaluate(() =>
				Object.fromEntries(
					Object.entries(window.runs).map(([id, a]) => {
						a.sort((x, y) => x - y);
						return [
							id,
							[
								a.length,
								...[0.5, 0.95, 1].map(
									(f) => +a[Math.floor((a.length - 1) * f)].toFixed(2),
								),
								a.filter((x) => x > 50).length,
							],
						];
					}),
				),
			),
		);
	} else {
		await p.evaluate(() => scrollBy({ top: 67, behavior: "instant" }));
		const y = await original();
		await enter();
		await opened();
		await p.goBack();
		await closed();
		assert.equal(await original(), y);
		await p.goForward();
		await opened();
		await p.keyboard.press("Escape");
		await closed();
		console.log("history, escape pass");
		await enter();
		await p.waitForSelector("[data-state=entering]");
		await p.keyboard.press("Escape");
		await closed();
		// Hold readiness until cancellation so a warm cache cannot win the race.
		let release;
		const pending = new Promise((resolve) => {
			release = resolve;
		});
		await p.route("**/ready/0*", async (route) => {
			await pending;
			await route.abort().catch(() => {});
		});
		await enter();
		await p.locator(".waiting button").click();
		release();
		await p.unroute("**/ready/0*");
		await closed();
		console.log("interrupted and cancelled pass");
		await p.route("**/ready/0*", (r) => r.abort());
		await enter();
		await p.waitForSelector("[data-state=error]");
		await p.screenshot({ path: "review/freeze-1440-failure.png" });
		await p.unroute("**/ready/0*");
		await p.locator(".failure button").click();
		await opened();
		await back();
		await closed();
		console.log("failed and retried pass");
		await p.emulateMedia({ reducedMotion: "reduce" });
		for (let i = 0; i < 3; i++) {
			active = i;
			await p
				.locator(".plate")
				.nth(i)
				.evaluate((el) =>
					el.scrollIntoView({ block: "center", behavior: "instant" }),
				);
			await wait(120);
			await enter();
			await opened();
			assert.equal(await p.locator(".crossing").count(), 0);
			await back();
			await closed();
		}
		await p.goto(base + "#start");
		await p.locator("form input").first().fill("example.com");
		await p.locator("#brief-goal").fill("Book a visit");
		await p.locator(".forward").click();
		await p.locator(".functions button").first().click();
		await p.goBack();
		await wait(350);
		assert.equal(
			await p.locator("form input").first().inputValue(),
			"example.com",
		);
		await p.goForward();
		await wait(350);
		assert.equal(
			await p.locator(".functions button").first().getAttribute("aria-pressed"),
			"true",
		);
		console.log("reduced motion and form browser history pass");
	}
	assert.deepEqual(errors, []);
} finally {
	await browser.close();
}
