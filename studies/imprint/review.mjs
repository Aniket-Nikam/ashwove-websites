import { browser } from "../../browser.mjs";
import { rename } from "node:fs/promises";
import assert from "node:assert/strict";
const url = "http://127.0.0.1:4328/";
const movie = process.argv.includes("--movie");
const errors = [];
try {
	for (const [width, height] of [
		[1440, 900],
		[390, 844],
		[320, 844],
		[1024, 768],
		[768, 1024],
		[375, 667],
		[844, 390],
	]) {
		if (movie && ![1440, 390].includes(width)) continue;
		const size = { width, height };
		const p = await browser.newPage({
			viewport: size,
			deviceScaleFactor: 1,
			...(movie ? { recordVideo: { dir: "review", size } } : {}),
		});
		p.setDefaultTimeout(6000);
		p.on("pageerror", (err) => errors.push(err.message));
		p.on("response", (r) => {
			if (r.status() >= 400) errors.push(r.url());
		});
		const pause = (ms) => p.waitForTimeout(ms);
		const file = "review/Imprint-" + width;
		const snap = async (name) => {
			if (!movie) await p.screenshot({ path: file + "-" + name + ".png" });
		};
		await p.goto(url);
		await p.evaluate(async () => {
			await document.fonts.ready;
			await document.images[0].decode();
		});
		const linear = await p.locator(".linear").count();
		async function travel(to, duration) {
			if (linear) {
				await p
					.locator("section")
					.nth(to)
					.evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
			} else
				await p.evaluate(
					async ({ to, duration }) => {
						const from = scrollY,
							start = performance.now();
						let t = 0;
						do {
							const time = await new Promise(requestAnimationFrame);
							t = Math.min(1, (time - start) / duration);
							scrollTo({
								top:
									from +
									(to * innerHeight - from) *
										(0.5 - 0.5 * Math.cos(t * Math.PI)),
								behavior: "instant",
							});
						} while (t < 1);
					},
					{ to, duration: movie ? duration : 1 },
				);
			await pause(movie ? 1550 : 210);
		}
		await pause(movie ? 1500 : 200);
		await snap("opening");
		if (!linear && !movie) {
			await travel(0.5, 1);
			await snap("reform");
		}
		await travel(1, 2500);
		await snap("work");
		if (!linear && !movie) {
			await travel(1.5, 1);
			await snap("change");
		}
		await travel(2, 2050);
		await snap("pricing");
		for (const i of movie ? [0, 2, 3] : [0, 1, 2, 3]) {
			const button = p.locator(".steps button").nth(i);
			await button.click();
			await pause(movie ? 1220 : 420);
			assert.equal(await button.getAttribute("aria-pressed"), "true");
			assert.equal(
				await p.locator(".estimate strong").innerText(),
				["$299 USD", "$599 USD", "$999 USD", "From $1,299 USD"][i],
			);
			assert.ok(
				await p.evaluate(
					() => document.documentElement.scrollWidth <= innerWidth,
				),
			);
			if (!linear)
				assert.ok(
					await p.evaluate(
						() =>
							document.querySelector(".estimate").getBoundingClientRect()
								.bottom <=
							document.querySelector(".fees .move").getBoundingClientRect()
								.top +
								1,
					),
					width + " price overlap " + i,
				);
			await snap(["home", "starter", "pro", "advanced"][i]);
		}
		if (movie) {
			await p.mouse.move(3, 3);
			await travel(1, 1650);
			await travel(0, 2000);
			const video = p.video();
			await p.close();
			await rename(await video.path(), file + ".webm");
		} else {
			await travel(0, 1);
			if (!linear) {
				await p.locator("nav a").first().focus();
				await p.keyboard.press("Enter");
				await p.waitForFunction(() => document.activeElement.matches(".work"));
				await p.keyboard.press("Tab");
				assert.ok(
					await p
						.locator(".work .enter")
						.evaluate(
							(el) =>
								el === document.activeElement && el.matches(":focus-visible"),
						),
				);
				await p.emulateMedia({ reducedMotion: "reduce" });
				await p.waitForSelector(".linear");
				assert.equal(
					await p.locator("section:visible:not([inert])").count(),
					3,
				);
				await p.locator(".fees").evaluate((el) => el.scrollIntoView());
				await pause(250);
				await snap("reduced");
			}
			await p.close();
		}
		console.log(
			width,
			linear ? "static flow" : "spatial",
			movie ? "walkthrough" : "passed",
		);
	}
	assert.deepEqual(errors, []);
} finally {
	await browser.close();
}
