import { start, url } from "./browser.mjs";
import { writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
const b = await start(),
	size = { width: 1280, height: 800 };
const p = await b.newPage({
	viewport: size,
	recordVideo: { dir: "evidence", size },
});
const wait = (t) => p.waitForTimeout(t),
	snap = (name) => p.screenshot({ path: "evidence/" + name + ".png" });
try {
	await p.addInitScript(() => {
		const Base = AudioContext;
		window.AudioContext = class extends Base {
			constructor(...args) {
				super(...args);
				const out = this.createGain(),
					rec = this.createMediaStreamDestination();
				out.connect(rec);
				out.connect(super.destination);
				Object.defineProperty(this, "destination", { value: out });
				window.r = new MediaRecorder(rec.stream);
				r.ondataavailable = async (e) =>
					(window.audioData = Array.from(
						new Uint8Array(await e.data.arrayBuffer()),
					));
				r.start();
			}
		};
	});
	const start = Date.now();
	await p.goto(url);
	await p.waitForSelector("#sculpture canvas");
	await wait(750);
	const offset = (Date.now() - start) / 1000;
	await p.click("#strike");
	await wait(650);
	const rect = await p.locator("#sculpture").boundingBox();
	for (const x of [0.36, 0.41, 0.55, 0.62]) {
		await p.mouse.click(
			rect.x + rect.width * x,
			rect.y + rect.height * (0.5 - (x - 0.48) * 0.44),
		);
		await wait(240);
	}
	await p.evaluate(() => scrollTo({ top: 285, behavior: "instant" }));
	await wait(400);
	await snap("transition");
	await p.evaluate(() => scrollTo(0, 0));
	await wait(800);
	await snap("reverse");
	await p.click("a.cta");
	await p.waitForSelector("#model canvas");
	await wait(850);
	await snap("settled");
	await p.click("#guide");
	for (const k of "adgdsa") {
		await p.keyboard.press(k, { delay: 180 });
		await wait(115);
	}
	await p.click("#guide");
	await p.click("#record");
	for (const k of "adgdk") {
		await p.keyboard.press(k, { delay: 190 });
		await wait(270);
	}
	await wait(1600);
	for (const i of [1, 2, 3]) {
		await p.locator("#tabs button").nth(i).click();
		await wait(400);
		if (i === 1) {
			await p.locator("#controls select").first().selectOption("C");
			await p.getByText("Strum", { exact: true }).click();
			await wait(650);
			await p.click("#angle");
			await wait(650);
		}
		if (i === 2) {
			await p.getByText("Overdrive", { exact: true }).click();
			for (const k of "adgh") {
				await p.keyboard.press(k);
				await wait(250);
			}
		}
		if (i === 3) {
			await p.click("#record");
			for (const k of "adsdadsd") {
				await p.keyboard.press(k);
				await wait(425);
			}
			await wait(550);
		}
	}
	await p.locator("#score").scrollIntoViewIfNeeded();
	await wait(400);
	await p.click("#listen");
	await wait(3950);
	await p.click("#listen");
	await p.evaluate(() => document.querySelector("#octaves").scrollIntoView());
	await wait(750);
	await p.click("#both");
	await wait(1200);
	await p.evaluate(() => r.stop());
	await p.waitForFunction(() => window.audioData);
	await writeFile(
		"evidence/film.webm",
		Buffer.from(await p.evaluate(() => window.audioData)),
	);
	await p.close();
	const path = await p.video().path();
	execFileSync("ffmpeg", [
		"-loglevel",
		"error",
		"-y",
		"-i",
		path,
		"-itsoffset",
		String(offset),
		"-i",
		"evidence/film.webm",
		"-map",
		"0:v",
		"-map",
		"1:a",
		"-c:v",
		"libx264",
		"-pix_fmt",
		"yuv420p",
		"-preset",
		"veryfast",
		"-crf",
		"19",
		"-c:a",
		"aac",
		"-movflags",
		"+faststart",
		"evidence/Sonora.mp4",
	]);
	console.log("Recorded", offset, path);
} finally {
	await b.close();
}
