import { browser } from "./browser.mjs";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const base = "http://127.0.0.1:4310";
const ids = ["frequency", "vellum", "little-rill"];
const errors = [];
try {
	for (const [width, height] of [
		[1440, 900],
		[390, 844],
		[320, 844],
		[1024, 768],
		[768, 1024],
	]) {
		const p = await browser.newPage({
			viewport: { width, height },
			hasTouch: width < 600,
		});
		p.setDefaultTimeout(11000);
		p.on("pageerror", (e) => errors.push([p.url(), e.message]));
		const wait = (ms) => p.waitForTimeout(ms);
		const shot = async (name) => {
			await wait(140);
			await p.screenshot({ path: "review/" + width + name + ".png" });
		};
		const jump = async (id) => {
			await p.evaluate(
				(id) => document.getElementById(id).scrollIntoView(),
				id,
			);
			await wait(220);
		};
		const click = (text) => p.getByText(text, { exact: true }).first().click();
		await p.goto(base);
		await p.evaluate(() => document.fonts.ready);
		assert.doesNotMatch(await p.locator("body").innerText(), /in India/i);
		assert.deepEqual(
			await p.locator("article").evaluateAll((a) => a.map((e) => e.id)),
			ids,
		);
		for (const id of ["root", ...ids, "services", "studio", "start"]) {
			await jump(id);
			await shot(id);
			assert.ok(
				await p.evaluate(
					() => document.documentElement.scrollWidth <= innerWidth,
				),
				width + id,
			);
		}
		await p.locator("footer").evaluate((el) => el.scrollIntoView());
		await shot("footer");
		await jump("phase2");
		await shot("process");
		if (width < 600) {
			await click("Menu");
			await p.locator("details nav a").first().click();
			await wait(100);
			assert.equal(new URL(p.url()).hash, "#work");
		}
		console.log(width, "layout");
		if (width === 1440 || width === 390) {
			for (const id of ids) {
				await jump(id);
				if (id === "little-rill") {
					// Hold one document request to inspect the in-place loading control.
					await p.route(
						"http://127.0.0.1:4314/",
						async (route) => {
							await wait(650);
							await route.continue();
						},
						{ times: 1 },
					);
				}
				const action = p.locator("#" + id + " .action");
				await action.click();
				if (id === "little-rill") {
					const area = await action.boundingBox(),
						busy = await p.locator(".waiting").boundingBox();
					assert.ok(
						area &&
							busy &&
							Math.abs(area.x - busy.x) < 4 &&
							Math.abs(area.y - busy.y) < 4,
					);
					await shot("loading");
				}
				await p.waitForSelector(
					"dialog[data-state=entering],dialog[data-state=open]",
				);
				await wait(60);
				if (id === "vellum")
					assert.equal(
						await p.frames()[1].locator("header").first().isVisible(),
						false,
					);
				await shot(id + "-in");
				await p.waitForSelector("dialog[data-state=open]");
				await wait(660);
				await shot(id + "-live");
				const f = p.frames()[1];
				if (id === "vellum")
					assert.equal(await f.locator("header").first().isVisible(), true);
				console.log(id, f.url(), await f.title());
				assert.ok((await f.locator("body").innerText()).length > 100);
				await click("Back to Ashwove");
				await wait(35);
				await shot(id + "-out");
				await p.waitForSelector("dialog", { state: "detached" });
				assert.equal(new URL(p.url()).hash, "#" + id);
				await shot(id + "-returned");
				await p
					.locator("#" + id + " .actions a")
					.last()
					.click();
				await p.waitForURL(base + "/work/" + id);
				await wait(700);
				await shot(id + "-case");
				await p.locator(".notes").evaluate((e) => e.scrollIntoView());
				await shot(id + "-notes");
				await click("← Back to selected work");
				await p.waitForURL(base + "/#" + id);
				await wait(700);
			}
			await jump("services");
			for (const button of await p.locator(".rates button").all()) {
				await button.click();
				assert.equal(await button.getAttribute("aria-pressed"), "true");
				assert.equal(
					await p.locator("#scope h3").innerText(),
					await button.locator("span").innerText(),
				);
			}
			await p.locator(".rates button").nth(2).click();
			await p
				.locator("#scope")
				.evaluate((e) => e.scrollIntoView({ block: "center" }));
			await wait(450);
			await shot("price");
			await p.locator("#services .line").click();
			await click("Continue →");
			assert.ok(await p.locator("#goal:invalid").count());
			await p.fill("#goal", "Help families plan a visit");
			await p.fill("#business", "Juniper School");
			await p.fill("#url", "https://example.org");
			await click("Continue →");
			await click("Expressive");
			await p.locator(".needs summary").click();
			await click("Our team will update the site");
			await click("Extra pages + quote");
			await p
				.getByRole("button", { name: "Optional Care · $59/month", exact: true })
				.click();
			await shot("features");
			await click("Continue →");
			await p.fill("#email", "example");
			await click("Review brief →");
			assert.ok(await p.locator("#email:invalid").count());
			await p.fill("#email", "test@example.org");
			await click("Review brief →");
			await shot("brief");
			const download = p.waitForEvent("download");
			await click("Download brief ↓");
			const text = await readFile(await (await download).path(), "utf8");
			assert.match(text, /One-time design fee — .999/);
			assert.match(text, /Monthly support — .59\/month/);
			assert.match(text, /Quote separately — Extra pages\n/);
			await p
				.getByRole("button", { name: "Edit Details", exact: true })
				.click();
			assert.equal(await p.inputValue("#email"), "test@example.org");
			assert.ok(
				await p
					.locator("form h3")
					.evaluate(
						(e) =>
							e === document.activeElement &&
							e.getBoundingClientRect().top > 78,
					),
			);
			await p.fill("#time", "June");
			await click("Update review →");
			assert.match(await p.locator(".sheet").innerText(), /June/);
			await click("Edit from the beginning");
			await click("Improvements");
			assert.equal(await p.inputValue("#url"), "https://example.org");
			await click("Redesign");
			assert.equal(await p.inputValue("#business"), "Juniper School");
			console.log(width, "brief passed");
		}
		await p.close();
	}
	console.log({ errors });
	assert.deepEqual(errors, []);
} finally {
	await browser.close();
}
