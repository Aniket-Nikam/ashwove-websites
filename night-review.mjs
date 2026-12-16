import { browser } from "./browser.mjs";
import { rename, readFile } from "node:fs/promises";
import assert from "node:assert/strict";
const base = "http://127.0.0.1:4310/";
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
		const path = "review/night-" + width + "-";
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
		const form = async () => {
			await go("#start");
			await inspect("brief1");
			if (!movie) {
				await one(".forward").click();
				assert.equal(await p.locator("form :invalid").count(), 1);
			}
			await fill("Website address", "example.com");
			assert.equal(
				await p.locator("form .choices [aria-pressed=true]").count(),
				3,
			);
			await click(".forward");
			if (width < 741) await go("form", 750, -95);
			await fill("What should visitors", "Book a first consultation");
			await click("form .choices button", 4);
			await click("form .choices button", 8);
			await inspect("brief2");
			if (width < 741) await go(".advance", 800, -420);
			await click(".forward");
			assert.equal(await one("form select").inputValue(), "pro");
			await fill("Existing booking", "Existing calendar");
			await p.locator("form select").nth(1).selectOption({ index: 3 });
			await p.locator("form select").nth(2).selectOption({ index: 2 });
			await fill("Your name", "Sample Owner");
			await fill("Contact email", "sample@example.com");
			if (width < 741) await go(".pair", 650, -180);
			await inspect("brief3");
			if (width < 741) await go(".advance", 800, -490);
			await click(".advance button");
			assert.equal(
				await one("form input").inputValue(),
				"Book a first consultation",
			);
			await click(".forward");
			assert.equal(
				await one("input[type=email]").inputValue(),
				"sample@example.com",
			);
			await click(".forward");
			await inspect("review");
			await click(".edit", 1);
			await fill("What should visitors", "Book a visit");
			await click(".forward");
			await go(".estimate", 1050, -165);
			await inspect("estimate");
			const draft = await download("form [download]");
			for (const t of [
				"Brand",
				"Content",
				"Systems",
				"Book a visit",
				"sample@example.com",
				"Online shop",
				"$999",
				"$59/month",
				"No enquiry sent",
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
			assert.ok((await download(".save a")).includes("Systems"));
			await inspect("keep");
			if (!movie) {
				await go("#roots", 1, Math.round(size.height * 0.5));
				await shot("bridge");
			}
			await go("#work", 1640);
			for (let i = 0; i < 3; i++) {
				await click(".index button", i);
				await delay(580);
				await shot(ids[i]);
			}
			if (!movie) {
				await p.evaluate(() => {
					const buttons = document.querySelectorAll(".index button");
					for (const i of [1, 2, 1, 0, 2, 1]) buttons[i].click();
				});
				await delay(650);
				assert.equal(
					await one("[aria-hidden=false].folioVisual").getAttribute("data-id"),
					"vellum",
				);
				await go("#top");
				await shot("reverse");
			}
			await go("#studio", 1850);
			for (let i = 0; i < 4; i++) {
				if (i) await click(".phases button", i);
				await pause(550);
				if (i === 1) await shot("studio");
			}
			await go("#fees");
			await shot("fees");
			if (!movie)
				for (const [i, label] of [
					"$299",
					"$599",
					"$999",
					"From $1,299",
					"Custom quote",
				].entries()) {
					await click(".offers button", i);
					assert.equal(await one(".scope h3").innerText(), label);
				}
			await click(".offers button", 2);
			await click(".scope .option");
			await pause();
			await shot("care");
			if (width < 741) await go(".scope", 800, -90);
			await pause();
			await form();
			if (!movie) {
				await p.emulateMedia({ reducedMotion: "reduce" });
				await go("#work");
				await one(".index button").focus();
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
				await load("night/identity.html");
				await shot("identity", true);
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
					await click(".index button", i);
					await delay(700);
				}
				const y = await p.evaluate(() => scrollY);
				await one(".action").click();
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
					await delay(224);
					await shot(id + "-enter");
					await delay(115);
					await shot(id + "-arrival");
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
				await one(".bar button").click();
				if (!cases && !movie) {
					await delay(280);
					await shot(id + "-leave");
					await delay(95);
					await shot(id + "-return");
				}
				await p.waitForSelector("dialog", { state: "detached" });
				await pause();
				assert.ok(Math.abs((await p.evaluate(() => scrollY)) - y) < 2);
				assert.equal(
					await one(".folioVisual[aria-hidden=false]").getAttribute("data-id"),
					id,
				);
				assert.equal(await p.locator(".crossing,.flight,iframe").count(), 0);
				console.log(width, id, ms, "ms to enter", p.url());
				if (cases) await shot("case-back-" + id);
			}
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
