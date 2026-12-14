import { browser } from "./browser.mjs";
for (const [width, height] of [
	[1440, 900],
	[390, 844],
]) {
	const p = await browser.newPage({
		viewport: { width, height },
		deviceScaleFactor: 0.58,
	});
	await p.goto("http://localhost:5173");
	await p.waitForTimeout(650);
	for (const y of [0, 300]) {
		await p.evaluate((y) => scrollTo(0, y), y);
		await p.waitForTimeout(160);
		await p.screenshot({ path: "review/" + width + "-" + y + ".png" });
	}
}
await browser.close();
