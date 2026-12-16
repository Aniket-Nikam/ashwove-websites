import { browser } from "./browser.mjs";
import { writeFileSync } from "node:fs";
import { bloom } from "./studies/duet/botany.ts";
try {
	const page = await browser.newPage();
	await page.addScriptTag({ content: String(bloom) });
	for (const [name, seed, petals, res] of [
		["sun", 4, 5, 1360],
		["moon", 9, 7, 1100],
	]) {
		const data = await page.evaluate(
			({ seed, petals, res }) => {
				const c = document.createElement("canvas");
				c.width = c.height = res;
				window.bloom(c, seed, petals);
				return c.toDataURL("image/webp", 0.925).split(",")[1];
			},
			{ seed, petals, res },
		);
		writeFileSync(
			"public/night/" + name + ".webp",
			Buffer.from(data, "base64"),
		);
	}
} finally {
	await browser.close();
}
