import { browser } from "../browser.mjs";
import { readFileSync, existsSync, statSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import assert from "node:assert/strict";
const dir = process.argv[2] + "/public",
	config = JSON.parse(readFileSync(process.argv[2] + "/vercel.json", "utf8"));
const local = process.argv.includes("--local");
const base = local ? "http://127.0.0.1:4391" : "https://ashwove.example";
const errors = [];
mkdirSync("review", { recursive: true });
try {
	await Promise.all(
		[1440, 900, 390, 320].map(async (width) => {
			const page = await browser.newPage({
				viewport: { width, height: width > 740 ? 900 : 844 },
				isMobile: width < 740,
				hasTouch: width < 740,
				reducedMotion: width === 320 ? "reduce" : "no-preference",
			});
			page.on("pageerror", (e) => errors.push(String(e)));
			page.on("console", (m) => {
				if (m.type() === "error") errors.push(m.text().slice(0, 160));
			});
			if (!local)
				await page.route("**/*", (r) => {
					const { origin, pathname: p } = new URL(r.request().url());
					if (origin !== base) return r.abort();
					let path = join(dir, p);
					if (!existsSync(path)) path += ".html";
					else if (statSync(path).isDirectory())
						path = join(path, "index.html");
					if (!existsSync(path)) {
						errors.push(p);
						return r.fulfill({ status: 404 });
					}
					const headers = Object.fromEntries(
						config.headers
							.filter((row) => new RegExp("^" + row.source + "$").test(p))
							.flatMap((row) => row.headers.map((h) => [h.key, h.value])),
					);
					return r.fulfill({ path, headers });
				});
			const shot = async (name) => {
				const img = await page.screenshot({
					path: "review/" + name + width + ".png",
				});
				await sharp(img)
					.resize({ width: Math.min(540, width) })
					.jpeg()
					.toFile("review/" + name + width + ".jpg");
			};
			page.setDefaultTimeout(9000);
			await page.goto(base);
			await page.waitForSelector(".sun");
			await page.evaluate(() => document.fonts.ready);
			await shot("entry");
			await page.evaluate(() => scrollTo({ top: 410, behavior: "instant" }));
			await shot("mid");
			const jump = async (sel) => {
				await page
					.locator(sel)
					.evaluate((el) =>
						el.scrollIntoView({ behavior: "instant", block: "center" }),
					);
				await page.waitForTimeout(350);
			};
			await jump("#roots");
			await page.locator(".serviceArt").evaluate((img) => img.decode());
			await shot("services");
			const controls = page.locator(".disciplines button");
			const top = await controls
				.first()
				.evaluate((el) => el.getBoundingClientRect().top);
			for (const [i, project] of [
				[1, "vellum"],
				[2, "frequency"],
				[0, "little-rill"],
			]) {
				const button = controls.nth(i);
				if (width === 390) await button.tap();
				else {
					await button.focus();
					await page.keyboard.press("Space");
				}
				await page
					.locator(".detail-" + project)
					.evaluate((img) => img.decode());
				await page.locator(".serviceArt").evaluate((img) => img.decode());
				if (i === 1) await shot("switch");
				await page.waitForTimeout(650);
				assert.equal(await button.getAttribute("aria-pressed"), "true");
				const link = page.locator("#serviceExample a");
				assert.equal(await link.getAttribute("href"), "#" + project);
				await link.hover();
				assert.equal(
					await link.evaluate((el) => getComputedStyle(el).textDecorationLine),
					"none",
				);
				assert(
					Math.abs(
						(await controls
							.first()
							.evaluate((el) => el.getBoundingClientRect().top)) - top,
					) < 2,
					"controls shifted at " + width,
				);
				await shot("service-" + project);
			}
			await page.locator("#serviceExample a").focus();
			await page.keyboard.press("Enter");
			await page.waitForURL("**/#little-rill");
			await page.waitForTimeout(1200);
			await shot("project");
			await jump("#burger-theory");
			await page.evaluate(() => document.fonts.ready);
			await page.locator(".dinerSign img").evaluate((img) => img.decode());
			assert(
				await page.evaluate(() => document.fonts.check('32px "Burger Shop"')),
			);
			assert.equal(await page.locator(".diner figcaption").count(), 0);
			await shot("diner");
			assert(
				await page.evaluate(
					() => document.documentElement.scrollWidth <= innerWidth,
				),
			);
			if (width === 390) {
				await page.locator(".diner .action").click();
				await page.waitForSelector("#open");
				await page.waitForTimeout(1000);
				await shot("burger");
				await page.locator(".hero [data-add]").first().click();
				await page.waitForSelector("#count:text('1')");
				await page.locator(".back-studio").click();
				await page.waitForSelector("#burger-theory");
				await page.waitForTimeout(600);
				await shot("returned");
				for (const id of ["frequency", "vellum", "little-rill"]) {
					await jump("#" + id);
					await page.locator("#" + id + " .action").click();
					await page.waitForTimeout(2800);
					await shot(id);
					await page.locator("dialog[open] .bar").waitFor();
					await page.keyboard.press("Escape");
					await page.waitForTimeout(1300);
				}
			}
			await jump("#top");
			await shot("reverse");
			await page.close();
		}),
	);
	console.log([...new Set(errors)]);
	assert.equal(errors.length, 0);
} finally {
	await browser.close();
}
