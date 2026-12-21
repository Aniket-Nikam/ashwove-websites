import { start, url } from "./browser.mjs";
import sharp from "sharp";
const b = await start();
const p = await b.newPage({ reducedMotion: "reduce" });
p.on("console", (m) => {
	if (["warning", "error"].includes(m.type()))
		console.log(m.text().slice(0, 220));
});
p.on("pageerror", console.log);
await p.goto(url);
async function snap(id, width) {
	await p.waitForTimeout(420);
	await sharp(await p.screenshot({ path: "evidence/" + id + width + ".png" }))
		.resize(Math.min(750, width))
		.jpeg({ quality: 90 })
		.toFile("evidence/" + id + width + ".jpg");
}
for (const width of [1440, 390, 320, 820]) {
	await p.setViewportSize({ width, height: width > 800 ? 900 : 844 });
	await p.evaluate(() => scrollTo(0, 0));
	await snap("home", width);
	await p.click("a.cta");
	await p.waitForTimeout(600);
	for (let j = 0; j < 4; j++) {
		await p.locator("#tabs button").nth(j).click();
		await snap("room" + j + "-", width);
		if (width === 1440 && (await p.locator("#angle").isVisible())) {
			await p.click("#angle");
			await snap("side" + j + "-", width);
		}
	}
	await p.click(".trial");
	await snap("trial", width);
	await p.click("#close");
	await p.click("#lesson");
	await snap("courses", width);
}
await b.close();
