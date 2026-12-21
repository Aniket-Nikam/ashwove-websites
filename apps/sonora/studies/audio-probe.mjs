import { createServer } from "node:http";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { start } from "../browser.mjs";
import { webkit } from "playwright";
import { resolve } from "node:path";
import { existsSync } from "node:fs";
await mkdir("evidence", { recursive: true });
const extra = resolve("evidence/browser/webkit-2413/Playwright.exe");
const server = createServer(async (req, res) => {
	if (req.url === "/tone.mp3") {
		res.setHeader("Content-Type", "audio/mpeg");
		res.end(await readFile("../public/notes/0-60.mp3"));
	} else res.end("<!doctype html><button>Begin</button>");
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const out = {};
try {
	for (const id of ["chromium", "webkit", "webkit2413"]) {
		if (id === "webkit2413" && !existsSync(extra)) continue;
		const b =
			id === "webkit2413"
				? await webkit.launch({
						executablePath: extra,
					})
				: await start(id);
		try {
			const p = await b.newPage();
			await p.goto("http://127.0.0.1:" + server.address().port + "/");
			await p.evaluate(() => {
				const probe = () =>
					Object.fromEntries(
						[
							"AudioContext",
							"webkitAudioContext",
							"OfflineAudioContext",
							"HTMLAudioElement",
							"Audio",
							"MediaRecorder",
						].map((k) => [k, typeof window[k]]),
					);
				window.result = {
					ua: navigator.userAgent,
					secure: isSecureContext,
					before: probe(),
				};
				document.querySelector("button").onclick = async () => {
					result.after = probe();
					const A = window.AudioContext || window.webkitAudioContext;
					if (A) {
						const ctx = new A(),
							osc = ctx.createOscillator(),
							gain = ctx.createGain(),
							meter = ctx.createAnalyser();
						gain.gain.value = 0.03;
						osc.connect(gain).connect(meter).connect(ctx.destination);
						osc.start();
						osc.stop(ctx.currentTime + 0.8);
						await ctx.resume();
						await new Promise((r) => setTimeout(r, 450));
						const buf = new Float32Array(2048);
						meter.getFloatTimeDomainData(buf);
						result.signal = Math.max(...buf);
						result.state = ctx.state;
						await ctx.close();
					}
					const a = document.createElement("audio");
					result.mime = a.canPlayType?.("audio/mpeg");
					try {
						a.src = "/tone.mp3";
						await Promise.race([
							a.play(),
							new Promise((_, rej) =>
								setTimeout(() => rej(Error("timeout")), 2800),
							),
						]);
						result.media = "playing";
						await new Promise((r) => setTimeout(r, 420));
						result.mediaTime = a.currentTime;
						a.pause();
					} catch (e) {
						result.media = e.message;
					}
					result.done = true;
				};
			});
			await p.click("button");
			await p
				.waitForFunction(() => result.done, null, { timeout: 7000 })
				.catch(() => {});
			out[id] = await p.evaluate(() => result);
			console.log(
				id,
				out[id].after.AudioContext,
				out[id].media,
				out[id].signal,
			);
		} finally {
			await b.close();
		}
	}
} finally {
	server.close();
	await writeFile("evidence/probe.json", JSON.stringify(out, null, 2));
}
