import { browser } from "./browser.mjs";
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
const url = "http://127.0.0.1:4330/";
const results = [];
try {
	for (const id of ["frequency", "vellum", "little-rill"]) {
		const p = await browser.newPage({
			viewport: { width: 1280, height: 800 },
			deviceScaleFactor: 0.75,
		});
		p.setDefaultTimeout(13000);
		const errors = [];
		p.on("pageerror", (e) => errors.push(e.message));
		await p.goto(url + "#" + id);
		await p.waitForTimeout(500);
		const act = p.locator("#" + id + " .action");
		for (const mode of ["cold", "warm"]) {
			const y = await p.evaluate(() => scrollY);
			for (const direction of ["in", "out"]) {
				const state = direction === "in" ? "entering" : "leaving";
				const wait = p.waitForFunction(
					(s) =>
						document.querySelector("dialog")?.dataset.state === s &&
						document.querySelector(".aperture").getAnimations().length > 0,
					state,
				);
				if (direction === "in") await act.click();
				else if (mode === "cold") await p.locator(".return").click();
				else await p.keyboard.press("Escape");
				await wait;
				const frames = await p.evaluate(async (s) => {
					const d = document.querySelector("dialog"),
						a = d.querySelector(".aperture");
					const clips = new Set(),
						times = [];
					let last;
					const sequence = [];
					while (d.dataset.state === s && d.isConnected && times.length < 200) {
						const now = await new Promise(requestAnimationFrame);
						if (last) times.push(now - last);
						last = now;
						if (d.isConnected && d.dataset.state === s) {
							const visible = getComputedStyle(
								d.querySelector(".aperture"),
							).opacity;
							const phase =
								getComputedStyle(a).visibility === "visible" &&
								Number(visible) > 0.5
									? "visible"
									: "hidden";
							const travelling = d.querySelector(".crossing");
							if (travelling) {
								const coverage =
									Number(getComputedStyle(travelling).opacity) +
									Number(visible);
								if (
									coverage !== 1 ||
									(Number(visible) !== 0 && Number(visible) !== 1)
								)
									throw new Error("Duplicate or missing artwork owner");
							}
							if (sequence.at(-1) !== phase) sequence.push(phase);
							if (d.querySelector(".bar")) throw new Error("Premature dock");
						}
						const proxy = d.querySelector(".crossing");
						if (proxy) clips.add(getComputedStyle(proxy).transform);
					}
					times.sort((a, b) => a - b);
					return {
						poses: clips.size,
						sequence: sequence.join("/"),
						median: times[Math.floor(times.length * 0.5)],
						p95: times[Math.floor(times.length * 0.95)],
						severe: times.filter((n) => n > 50).length,
					};
				}, state);
				assert.ok(frames.poses > 3);
				assert.equal(
					frames.sequence,
					direction === "in" ? "hidden/visible" : "visible/hidden",
				);
				if (direction === "in") {
					await p.waitForSelector("dialog[data-state=open]");
					assert.ok(
						(await p.frames()[1].locator("body").innerText()).length > 100,
					);
				} else {
					await p.waitForSelector("dialog", { state: "detached" });
					assert.ok(Math.abs(y - (await p.evaluate(() => scrollY))) < 3);
					assert.equal(new URL(p.url()).hash, "#" + id);
					assert.equal(
						await p.locator("#" + id + " .anchorArt").getAttribute("data-id"),
						id,
					);
				}
				results.push({ id, mode, direction, ...frames });
			}
		}
		await p.goto(url + "work/" + id);
		await p.waitForTimeout(780);
		await act.click();
		await p.waitForSelector("dialog[data-state=open]");
		await p.frames()[1].locator("body").press("Escape");
		await p.waitForSelector("dialog", { state: "detached" });
		assert.equal(p.url(), url + "work/" + id);
		console.log(id, "cold warm case and frame escape", errors);
		assert.equal(errors.length, 0);
		await p.close();
	}
	writeFileSync("review/night-journeys.json", JSON.stringify(results, null, 2));
	console.table(results);
} finally {
	await browser.close();
}
