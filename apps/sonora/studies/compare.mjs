import { start } from "../browser.mjs";
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
await mkdir("evidence", { recursive: true });
const b = await start(),
	p = await b.newPage();
p.on("pageerror", (e) => console.log("error", e.message));
p.on("console", (m) => {
	if (m.type() === "error") console.log(m.text().slice(0, 150));
});
const sleep = (t) => p.waitForTimeout(t);
const url = process.env.STUDY_URL || "http://127.0.0.1:5198";
try {
	for (const id of process.argv[2] || "abc")
		for (const w of (process.argv[3] || "1440,390,320,820")
			.split(",")
			.map(Number)) {
			const h = w < 600 ? 844 : 900;
			await p.setViewportSize({ width: w, height: h });
			await p.goto(url + "/" + id + "/", { waitUntil: "networkidle" });
			await p.evaluate(() => document.fonts.ready);
			async function capture(tag) {
				await sleep(440);
				const name = "evidence/" + id + w + "-" + tag;
				await sharp(await p.screenshot({ path: name + ".png" }))
					.resize(Math.min(690, w))
					.jpeg({ quality: 90 })
					.toFile(name + ".jpg");
			}
			console.log(
				id,
				w,
				await p.evaluate(() => [
					document.body.scrollWidth,
					document.body.scrollHeight,
					document.querySelector("h1")?.innerText?.slice(0, 22),
				]),
			);
			await capture("open");
			for (const [id2, name] of [
				["#approach", "story"],
				["#play", "play"],
				["#programmes", "learn"],
				["footer", "end"],
			]) {
				await p.evaluate((s) => {
					const e = document.querySelector(s);
					if (e)
						scrollTo({
							top: scrollY + e.getBoundingClientRect().top - 68,
							behavior: "instant",
						});
				}, id2);
				await capture(name);
			}
			await p.evaluate(() =>
				scrollTo({ top: Math.round(innerHeight * 0.42), behavior: "instant" }),
			);
			await capture("mid");
			await p.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
			await capture("back");
		}
} finally {
	await b.close();
}
