import { browser } from "./browser.mjs";
import assert from "node:assert/strict";
try {
	const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
	p.setDefaultTimeout(15000);
	const cdp = await p.context().newCDPSession(p);
	for (const id of ["frequency", "vellum", "little-rill"]) {
		await p.goto("http://127.0.0.1:4330/#" + id);
		await p.locator("#" + id + " .action").click();
		await p.waitForSelector("dialog[data-state=open]");
		const frame = p.frames()[1];
		if (id === "frequency") {
			await frame.locator('a[href*="#listen"]').first().click();
			await p.waitForTimeout(800);
			await frame.locator('[data-id="0"]').click();
			await p.waitForTimeout(1700);
			await frame.locator("#play").click();
			await frame.waitForFunction(
				() => document.querySelector("#elapsed")?.textContent !== "0:00",
			);
			console.log("counter", await frame.locator("#elapsed").innerText());
		} else if (id === "vellum") {
			await frame.locator('a[href*="colour-atelier"]').first().click();
			const swatch = frame.locator('[aria-label="Poppy Silk"]').first();
			await p.waitForTimeout(950);
			await swatch.click();
			assert.equal(await swatch.getAttribute("aria-pressed"), "true");
			await p.waitForTimeout(500);
			await frame.locator('a[href*="appointments"]').first().click();
			await frame.waitForURL(/appointments/);
			console.log(
				"swatch and appointments",
				await frame.locator("h1").first().innerText(),
			);
		} else {
			await frame.locator('a[href*="plan-a-visit"]:visible').first().click();
			await p.waitForTimeout(1600);
			console.log(p.frames().map((f) => f.url()));
			await frame.waitForURL(/plan-a-visit/);
			assert.equal(
				await frame.evaluate(() => document.fonts.check("18px Fraunces")),
				true,
			);
			const results = await frame.evaluate(async () => {
				const f = document.querySelector("#visit-form");
				const body = new FormData(f);
				const endpoint = new URL(f.dataset.visitEndpoint, location.href);
				if (endpoint.href !== "http://127.0.0.1:4315/sample-visit")
					throw Error("Expected the isolated WordPress sample adapter");
				async function submit() {
					const response = await fetch(endpoint, { method: "POST", body });
					return [response.status, (await response.json()).ok];
				}
				body.delete("programme");
				const missing = await submit();
				body.set("programme", f.querySelector("#programme").options[1].value);
				body.set("visit_preference", "A morning visit");
				body.set("website", "decoy");
				const spam = await submit();
				body.delete("website");
				const valid = await submit();
				const replay = await submit();
				body.set("visit_preference", "An afternoon visit");
				return [missing, spam, valid, replay, await submit()];
			});
			console.log("WordPress synthetic validation, spam, receipt, replay and conflict", results);
			assert.deepEqual(results, [[422,false],[422,false],[200,true],[200,true],[409,false]]);
			console.log("visit", await frame.locator("h1").first().innerText());
		}
		await p.getByRole("button",{name:"Back to Ashwove"}).click();
		await p.waitForSelector("dialog", { state: "detached" });
		assert.equal(new URL(p.url()).hash, "#" + id);
		assert.equal(
			await p.locator("#" + id + " .anchorArt").getAttribute("data-id"),
			id,
		);
	}
	await p.goto("http://127.0.0.1:4330/#frequency");
	for (let i = 0; i < 4; i++) {
		await p.locator("#frequency .action").click();
		await p.waitForSelector("dialog[data-state=open]");
		await p.getByRole("button",{name:"Back to Ashwove"}).click();
		await p.waitForSelector("dialog", { state: "detached" });
		await cdp.send("HeapProfiler.collectGarbage");
		console.log((await cdp.send("Runtime.getHeapUsage")).usedSize);
	}
} finally {
	await browser.close();
}
