import { browser } from "./browser.mjs";
import { rename, readFile } from "node:fs/promises";
import assert from "node:assert/strict";
const base = "http://127.0.0.1:4330/";
const widths = process.argv.slice(3).map(Number);
const mode = process.argv[2];
const movie = mode.startsWith("film");
const ids = ["frequency", "vellum", "little-rill"];
const errors = [];
try {
	for (const width of widths) {
		const size = {
			width,
			height: { 1440: 900, 1024: 768, 768: 1024 }[width] || 844,
		};
		const path = "review/freeze-" + width + "-";
		const p = await browser.newPage({
			viewport: size,
			...(movie ? { recordVideo: { dir: "review", size } } : {}),
		});
		p.setDefaultTimeout(14500);
		p.on("pageerror", (err) => errors.push(err.message));
		p.on("console", (m) => {
			if (m.type() === "error") console.log("console", m.text().slice(0, 140));
		});
		const one = (s) => p.locator(s).first();
		const click = async (s, n = 0) => {
			await p.locator(s).nth(n).click();
			await pause(400);
		};
		const delay = (ms) => p.waitForTimeout(ms);
		const pause = (ms = 800) => delay(movie ? ms : 180);
		const shot = async (key, fullPage = false) => {
			if (!movie) await p.screenshot({ path: path + key + ".png", fullPage });
		};
		const go = async (selector, ms = 1300, delta = 0) => {
			await p.evaluate(
				async ({ selector, ms, delta }) => {
					const dest = document.querySelector(selector);
					const start = performance.now(),
						from = scrollY,
						dist = dest.getBoundingClientRect().top + delta;
					let t = 0;
					do {
						const now = await new Promise(requestAnimationFrame);
						t = Math.min(1, Math.max(0, (now - start) / ms));
						scrollTo({
							top: from + dist * (0.5 - 0.5 * Math.cos(Math.PI * t)),
							behavior: "instant",
						});
					} while (t < 1);
				},
				{ selector, ms: movie ? ms : 1, delta },
			);
			await pause(600);
		};
		const load = async (suffix) => {
			await p.goto(base + suffix);
			await p.evaluate(async () => {
				await document.fonts.ready;
				await Promise.all([...document.images].map((el) => el.decode()));
			});
			await pause(900);
		};
		const fill = async (name, text) => {
			await p.getByLabel(name, { exact: false }).first().fill(text);
			await pause(250);
		};
		const download = async (selector) => {
			const done = p.waitForEvent("download");
			await one(selector).click();
			return readFile(await (await done).path(), "utf8");
		};
		const inspect = async (key) => {
			await pause();
			assert.ok(
				await p.evaluate(
					() => document.documentElement.scrollWidth <= innerWidth,
				),
			);
			await shot(key);
		};
		const center = async (id) => {
			const h = await one("#" + id).evaluate((el) => el.offsetHeight);
			await go(
				"#" + id,
				1500,
				width < 741 ? -44 : Math.max(-110, (h - size.height) / 2 - 32),
			);
		};
		const form = async () => {
			await go("#start");
			if (!movie) {
				await one(".forward").click();
				assert.equal(await p.locator("form :invalid").count(), 2);
			}
			await fill("Website address", "example.com");
			await fill("What should visitors", "Book a first consultation");
			assert.equal(
				await p.locator("form .carry [aria-pressed=true]").count(),
				3,
			);
			await inspect("brief1");
			await click(".forward");
			assert.equal(await one("form select").inputValue(), "pro");
			if (width < 741) await go(".functions", 750, -164);
			await click("form .functions button", 4);
			await click("form .functions button", 8);
			await inspect("brief2");
			await click("form .extra summary");
			await fill("Existing booking", "Existing calendar");
			await click(".forward");
			await p.locator("form select").nth(0).selectOption({ index: 3 });
			await p.locator("form select").nth(1).selectOption({ index: 2 });
			await fill("Business name", "Sample Studio");
			await fill("Country", "Canada");
			await fill("Your name", "Sample Owner");
			await fill("Contact email", "sample@example.com");
			await inspect("brief3");
			await click(".advance button");
			assert.equal(await one(".extra input").inputValue(), "Existing calendar");
			await click(".forward");
			assert.equal(
				await one("input[type=email]").inputValue(),
				"sample@example.com",
			);
			await click(".forward");
			await inspect("review");
			await click(".editors summary");
			await fill("What should visitors", "Book a visit");
			await inspect("edit");
			await click(".editors summary");
			await go(".estimate", 900, -220);
			await inspect("estimate");
			const draft = await download("form [download]");
			for (const t of [
				"Brand",
				"Content",
				"Systems",
				"Book a visit",
				"sample@example.com",
				"Online shop",
				"Provider compatibility review",
				"Two consolidated revision rounds",
				"14 days",
				"$999",
				"$59/month",
				"This copy does not confirm delivery.",
			])
				assert.ok(draft.includes(t), t);
			await pause();
			await go("footer");
			await inspect("footer");
		};
		if (["site", "film-site"].includes(mode)) {
			await load("");
			await inspect("opening");
			if (!movie) {
				await go("#top", 1, Math.round(size.height * 0.61));
				await shot("forward");
			}
			await go("#roots", 1950);
			await shot("discovery");
			for (const i of [1, 2]) await click(".specimens button", i);
			assert.equal(
				await p.locator("#roots [download], #roots .save").count(),
				0,
			);
			await inspect("keep");
			if (!movie) {
				await go("#work", 1, -Math.round(size.height * 0.34));
				await shot("bridge");
			}
			await go("#work", 1380);
			await inspect("catalogue");
			for (const id of ids) {
				await center(id);
				await inspect(id);
			}
			if (!movie) {
				for (const id of ids.slice().reverse()) await center(id);
				await go("#top");
				await shot("reverse");
			}
			await go("#studio", 1800);
			await shot("studio");
			await go(".herbarium", 860, -95);
			await click(".phase summary", 1);
			await inspect("process");
			if (width < 741) await go(".phase:last-child", 920, -320);
			await go("#fees");
			await shot("fees");
			if (!movie) {
				for (const [i, label] of [
					"$299",
					"$599",
					"$999",
					"From $1,299",
					"Custom quote",
				].entries()) {
					await click(".offers button", i);
					assert.ok(
						(
							await p.locator(".offers button span").nth(i).innerText()
						).includes(label),
					);
				}
			}
			await click(".offers button", 2);
			await go(".decisions", 1150, -145);
			await click(".decisions .option");
			await click(".decisions > div:last-child summary");
			await inspect("care");
			await form();
			if (!movie) {
				await p.emulateMedia({ reducedMotion: "reduce" });
				await go("#work");
				await one(".action").focus();
				await p.keyboard.press("Tab");
				assert.ok(
					await p.evaluate(() =>
						document.activeElement.matches(":focus-visible"),
					),
				);
				await shot("keyboard");
				if (width < 741) {
					await click("header button");
					await shot("menu");
					await p.keyboard.press("Escape");
					assert.equal(
						await one("header button").getAttribute("aria-expanded"),
						"false",
					);
				}
			}
		}
		if (["projects", "film-projects", "cases", "film-cases"].includes(mode)) {
			const cases = mode.endsWith("cases");
			if (!cases) await load("#work");
			for (const [i, id] of ids.entries()) {
				if (cases) {
					await load("work/" + id);
					await inspect("case-" + id);
					await go("#notes");
					await click("details summary");
					await inspect("notes-" + id);
					await go("#work");
					if (movie) continue;
				} else {
					await center(id);
					await delay(700);
				}
				if (cases) await center(id);
				const y = await p.evaluate(() => scrollY);
				if (!movie && !cases)
					await p.evaluate(() => {
						const animate = Element.prototype.animate;
						Element.prototype.animate = function (...args) {
							const a = animate.apply(this, args);
							if (
								document.querySelector("dialog[open]") &&
								a.effect.getTiming().fill === "both"
							)
								a.pause();
							return a;
						};
						window.restore = () => {
							Element.prototype.animate = animate;
						};
					});
				const pose = async (t) => {
					await p.evaluate((t) => {
						for (const a of document.getAnimations())
							if (
								a.playState === "paused" &&
								a.effect.getTiming().fill === "both"
							) {
								if (t === null) a.play();
								else a.currentTime = t * a.effect.getTiming().duration;
							}
					}, t);
					await delay(80);
				};
				await one("#" + id + " .action").click();
				const now = Date.now();
				await p.waitForSelector(
					"dialog:is([data-state=entering],[data-state=open],[data-state=error])",
				);
				const ms = Date.now() - now;
				assert.notEqual(
					await one("dialog").getAttribute("data-state"),
					"error",
				);
				if (!cases && !movie) {
					await pose(0.33);
					await shot(id + "-enter");
					await pose(i === 2 ? 0.515 : 0.57);
					await shot(id + "-register");
					await pose(0.68);
					await shot(id + "-arrival");
					await pose(null);
				}
				await p.waitForSelector("[data-state=open]");
				if (i === 2)
					console.log(
						"rigs",
						await p
							.frameLocator("iframe")
							.locator(".paper-theatre")
							.getAttribute("data-rigs"),
					);
				await pause(1500);
				if (!cases) await shot(id + "-open");
				const control = one(".bar button");
				if (!cases) {
					await control.hover();
					await pause(430);
					await shot(id + "-hover");
					await p.keyboard.press("Tab");
					await control.focus();
					await pause(350);
					await shot(id + "-focus");
				}
				await control.click({ delay: 145 });
				if (!cases && !movie) {
					await pose(0.34);
					await shot(id + "-leave");
					await pose(i === 2 ? 0.49 : 0.44);
					await shot(id + "-release");
					await pose(0.7);
					await shot(id + "-return");
					await pose(null);
					await p.evaluate(() => window.restore());
				}
				await p.waitForSelector("dialog", { state: "detached" });
				await pause();
				assert.ok(Math.abs((await p.evaluate(() => scrollY)) - y) < 2);
				assert.equal(
					await one("#" + id + " .anchorArt").getAttribute("data-id"),
					id,
				);
				assert.equal(await p.locator(".crossing,.flight,iframe").count(), 0);
				console.log(width, id, ms, "ms to enter", p.url());
				if (cases) await shot("case-back-" + id);
			}
		}
		if (mode === "film-projects") {
			await go("#work", 4200);
			await pause(450);
		}
		const video = p.video();
		await p.close();
		if (movie) await rename(await video.path(), path + mode.slice(5) + ".webm");
		console.log(mode, width, "pass");
	}
	assert.deepEqual(errors, []);
} finally {
	await browser.close();
}
