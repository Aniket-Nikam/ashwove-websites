import { browser } from "../../browser.mjs";
import { readFile, rename } from "node:fs/promises";
import assert from "node:assert/strict";
const movie = process.argv.includes("--movie");
const preview = "http://127.0.0.1:4330/";
const errors = [];
const sizes = [
	[1440, 900],
	[390, 844],
	[320, 844],
	[1024, 768],
	[768, 1024],
];
try {
	for (const [width, height] of sizes) {
		if (movie && ![1440, 390].includes(width)) continue;
		for (const name of ["garden", "proof"]) {
			const size = { width, height };
			const p = await browser.newPage({
				viewport: size,
				deviceScaleFactor: 1,
				...(movie ? { recordVideo: { dir: "review", size } } : {}),
			});
			p.setDefaultTimeout(9500);
			p.on("pageerror", (err) => errors.push(err.message));
			p.on("response", (r) => {
				if (r.status() >= 400) errors.push(r.url());
			});
			const file = "review/" + name + "-" + width;
			const wait = (ms) => p.waitForTimeout(ms);
			const shot = async (label) => {
				if (!movie) await p.screenshot({ path: file + "-" + label + ".png" });
			};
			const pause = async (ms = 950) => wait(movie ? ms : 180);
			const position = () => p.evaluate(() => scrollY);
			async function travel(id, ms = 1750) {
				await p.evaluate(
					async ({ id, ms }) => {
						const from = scrollY,
							start = performance.now(),
							dist = document.getElementById(id).getBoundingClientRect().top;
						let t = 0;
						do {
							const now = await new Promise(requestAnimationFrame);
							t = Math.min(1, (now - start) / ms);
							scrollTo({
								top: from + dist * (0.5 - 0.5 * Math.cos(t * Math.PI)),
								behavior: "instant",
							});
						} while (t < 1);
					},
					{ id, ms: movie ? ms : 1 },
				);
				await pause(800);
			}
			await p.goto(preview + name);
			await p.evaluate(async () => {
				await document.fonts.ready;
				await Promise.all(Array.from(document.images, (img) => img.decode()));
			});
			await wait(movie ? 1500 : 550);
			await shot("opening");
			if (name === "proof") {
				const range = p.locator("input");
				if (movie) {
					const b = await range.boundingBox();
					await p.mouse.move(b.x + b.width * 0.52, b.y + b.height * 0.5);
					await p.mouse.down();
					for (const v of [0.19, 0.88, 0.52])
						await p.mouse.move(b.x + b.width * v, b.y + b.height * 0.5, {
							steps: 24,
						});
					await p.mouse.up();
				} else {
					await range.focus();
					await p.keyboard.press("End");
					assert.equal(await range.inputValue(), "96");
					await wait(250);
					await shot("focus");
					await p.keyboard.press("Home");
					assert.equal(await range.inputValue(), "4");
					await range.fill("52");
					await range.blur();
				}
				await pause(450);
			}
			if (!movie) {
				await p.evaluate(() =>
					scrollTo({ top: innerHeight * 0.48, behavior: "instant" }),
				);
				await wait(300);
				await shot("transition");
			}
			if (name === "garden") {
				await travel("roots", 2450);
				await shot("business");
				await p.locator(".specimens button").nth(1).click();
				await pause(700);
				await p.locator(".specimens button").nth(2).click();
				await pause();
				await shot("selection");
				assert.equal(
					await p.locator(".specimens [aria-pressed=true]").count(),
					3,
				);
				if (!movie) {
					const down = p.waitForEvent("download");
					await p.locator(".save a").click();
					const draft = await readFile(await (await down).path(), "utf8");
					for (const t of ["Brand", "Content", "Systems", "Nothing sent"])
						assert.ok(draft.includes(t));
				}
			}
			await travel("work", 2050);
			const start = await position();
			for (const [i, project] of [
				"frequency",
				"vellum",
				"little-rill",
			].entries()) {
				if (i) await p.locator(".index button").nth(i).click();
				await p
					.locator(".folioVisual img")
					.first()
					.evaluate((img) => img.decode());
				await wait(movie ? 1360 : 960);
				assert.equal(
					await p.locator(".folioVisual").getAttribute("data-id"),
					project,
				);
				assert.ok(
					(await p.locator(".story a").first().getAttribute("href")).endsWith(
						"#explore-" + project,
					),
				);
				await shot(project);
				if (!movie)
					assert.ok(
						await p.evaluate(
							() => document.documentElement.scrollWidth <= innerWidth,
						),
					);
			}
			await p.locator(".index button").first().click();
			await pause(800);
			if (!movie)
				console.log(
					name,
					width,
					"project scroll delta",
					Math.round((await position()) - start),
				);
			if (name === "proof") {
				await travel("rates");
				await shot("business");
				const select = p.locator("select");
				for (const i of movie ? [2, 3] : [0, 1, 2, 3]) {
					await select.selectOption(String(i));
					await pause();
					assert.ok(
						(await p.locator(".amount strong").innerText()).includes(
							["$299", "$599", "$999", "$1,299"][i],
						),
					);
				}
				await p.locator(".pick button").click();
				await pause(1300);
				assert.match(await p.locator(".amount p").innerText(), /59\/month/);
				await shot("selection");
				if (
					!movie &&
					(await p.evaluate(
						() =>
							innerHeight + scrollY < document.documentElement.scrollHeight - 5,
					))
				) {
					await p.evaluate(() =>
						scrollTo({
							top: document.documentElement.scrollHeight,
							behavior: "instant",
						}),
					);
					await wait(240);
					await shot("terms");
				}
			}
			await travel("top", 2300);
			await shot("return");
			assert.equal(await position(), 0);
			if (!movie) {
				await p.emulateMedia({ reducedMotion: "reduce" });
				await p.locator("header nav a").first().focus();
				await p.keyboard.press("Enter");
				await wait(450);
				assert.ok(
					Math.abs(
						await p
							.locator("#work")
							.evaluate((el) => el.getBoundingClientRect().top),
					) < 3,
				);
				await p.keyboard.press("Tab");
				assert.ok(
					await p.evaluate(() =>
						document.activeElement.matches(":focus-visible"),
					),
				);
				await shot("keyboard");
			}
			const video = p.video();
			await p.close();
			if (movie) await rename(await video.path(), file + ".webm");
			console.log(name, width, "ok");
		}
	}
	assert.deepEqual(errors, []);
} finally {
	await browser.close();
}
