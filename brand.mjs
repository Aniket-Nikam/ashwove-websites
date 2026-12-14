import { browser } from "./browser.mjs";
import { readFileSync, writeFileSync } from "node:fs";
try {
	const p = await browser.newPage({ viewport: { width: 1200, height: 630 } });
	const svg = readFileSync("public/favicon.svg", "utf8");
	for (const n of [32, 180, 192, 512]) {
		await p.setContent(
			"<style>body{margin:0}svg{width:" + n + "px}</style>" + svg,
		);
		const png = await p.screenshot({
			clip: { x: 0, y: 0, width: n, height: n },
			omitBackground: true,
		});
		if (n === 32) {
			const head = Buffer.from([
				0, 0, 1, 0, 1, 0, 32, 32, 0, 0, 1, 0, 32, 0, 0, 0, 0, 0, 22, 0, 0, 0,
			]);
			head.writeUInt32LE(png.length, 14);
			writeFileSync("public/favicon.ico", Buffer.concat([head, png]));
		} else
			writeFileSync(
				n === 180 ? "public/apple-touch-icon.png" : "public/icon-" + n + ".png",
				png,
			);
	}
	await p.goto("http://127.0.0.1:4310");
	await p.evaluate(() => document.fonts.ready);
	await p.addStyleTag({
		content: "header,.scroll,.tuner{display:none}.title{top:42%}",
	});
	await p.waitForTimeout(300);
	await p.screenshot({ path: "public/share.png" });
} finally {
	await browser.close();
}
