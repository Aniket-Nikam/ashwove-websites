import { start, url } from "./browser.mjs";
import { writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
const data = { errors: [], engines: {}, axe: [], audio: [], perf: {} };
const b = await start();
const p = await b.newPage({
	viewport: { width: 1440, height: 900 },
	hasTouch: true,
	reducedMotion: "reduce",
});
p.setDefaultTimeout(6000);
p.on("pageerror", (e) => {
	data.errors.push(e.message);
	console.error(e.message);
});
function observe() {
	window.stats = { lcp: 0, cls: 0, events: [] };
	for (const [type, f] of [
		["largest-contentful-paint", (e) => (stats.lcp = Math.round(e.startTime))],
		[
			"layout-shift",
			(e) => {
				if (!e.hadRecentInput) stats.cls += e.value;
			},
		],
		[
			"event",
			(e) => {
				if (e.interactionId) stats.events.push(e.duration);
			},
		],
	]) {
		new PerformanceObserver((l) => l.getEntries().forEach(f)).observe({
			type,
			buffered: true,
			durationThreshold: 16,
		});
	}
	const C = AudioContext;
	window.AudioContext = class extends C {
		constructor(...args) {
			super(...args);
			const tap = this.createGain(),
				d = this.createMediaStreamDestination(),
				a = this.createAnalyser();
			a.fftSize = 4096;
			tap.connect(super.destination);
			tap.connect(d);
			tap.connect(a);
			Object.defineProperty(this, "destination", { value: tap });
			const r = new MediaRecorder(d.stream);
			r.ondataavailable = async (e) =>
				(window.bytes = Array.from(new Uint8Array(await e.data.arrayBuffer())));
			r.start();
			window.rec = r;
			window.ac = this;
			window.peak = () => {
				const arr = new Float32Array(4096);
				a.getFloatTimeDomainData(arr);
				return Math.max(...arr.map(Math.abs));
			};
		}
	};
}
const wait = (t) => p.waitForTimeout(t);
async function axe(name) {
	const a = await p.evaluate(async () => {
		const r = await window.axe.run({
			runOnly: {
				type: "tag",
				values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"],
			},
		});
		return r.violations.map((v) => [v.id, v.nodes.length, v.nodes[0].target]);
	});
	data.axe.push([name, a]);
	console.log(name, a);
}
async function shot(name) {
	await p.screenshot({ path: "evidence/" + name + ".png" });
}
try {
	await p.addInitScript(observe);
	await p.goto(url);
	await wait(900);
	assert.equal(await p.evaluate(() => !!window.rec), false);
	await p.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
	await axe("home");
	await p.click("#strike");
	await p.waitForFunction(() => peak() > 0.001);
	await p.click("#sound");
	await p.click("#mute");
	await wait(300);
	assert((await p.evaluate(() => peak())) < 0.0001);
	await p.click("#mute");
	await p.click("#sound");
	await p.click("a.cta");
	await p.waitForSelector("#model canvas");
	await wait(450);
	const cdp = await p.context().newCDPSession(p);
	const heap = async () =>
		Math.round((await cdp.send("Runtime.getHeapUsage")).usedSize / 1048576);
	data.beforeMiB = await heap();
	for (let i = 0; i < 4; i++) {
		await p.locator("#tabs button").nth(i).click();
		await wait(300);
		const pads = p.locator("#pads button");
		assert.equal(await pads.count(), [25, 6, 6, 7][i]);
		await p.click("#guide");
		for (const letter of ["adgfsa", "asdfgh", "adghgd", "adsdadsd"][i])
			await p.keyboard.press(letter, { delay: 50 });
		if (i === 0) {
			await p.click("#guide");
			await p.click("#guide");
			for (const k of "adgdsa") await p.keyboard.press(k, { delay: 55 });
		}
		assert.match(await p.innerText("#instruction"), /complete/);
		await p.click("#guide");
		if (!i) {
			await p.getByText("Sustain", { exact: true }).click();
			for (const k of ["a", "d", "g"]) await p.keyboard.down(k);
			assert.equal(await p.locator(".pressed").count(), 3);
			for (const k of ["a", "d", "g"]) await p.keyboard.up(k);
			await wait(200);
			assert((await p.evaluate(() => peak())) > 0.0005);
			await p.getByText("Sustain", { exact: true }).click();
			await p.getByText("− Octave").click();
			await p.keyboard.press("a");
			assert.match(await p.innerText("#note"), /C3/);
			await p.getByText("+ Octave").click();
			const pts = await pads.evaluateAll((els) =>
				[0, 4].map((k) => {
					const r = els[k].getBoundingClientRect();
					return { x: r.x + r.width / 2, y: r.bottom - 15 };
				}),
			);
			await cdp.send("Input.dispatchTouchEvent", {
				type: "touchStart",
				touchPoints: pts,
			});
			assert.equal(await p.locator(".pressed").count(), 2);
			await cdp.send("Input.dispatchTouchEvent", {
				type: "touchEnd",
				touchPoints: [],
			});
		} else if (i !== 3) {
			await p.locator("#controls select").first().selectOption("Em");
			await p.locator("#controls select").nth(1).selectOption("2");
			await p.getByText("Strum", { exact: true }).click();
			await wait(220);
			assert.match(await p.innerText("#note"), /F♯4/);
			const g = await p.locator("#deck").boundingBox();
			await p.mouse.move(
				g.x + g.width * 0.74,
				g.y + g.height * 0.5 - g.width * 0.02675,
			);
			await p.mouse.down();
			await p.mouse.move(
				g.x + g.width * 0.74,
				g.y + g.height * 0.5 + g.width * 0.02675,
				{ steps: 7 },
			);
			await p.mouse.up();
			assert.match(await p.innerText("#note"), /F♯4/);
			await p.getByText("Close-up").click();
			await wait(120);
			const box = await p.locator("#deck").boundingBox();
			await p.mouse.move(box.x + box.width / 2, box.y + box.height * 0.26);
			await p.mouse.down();
			await p.mouse.move(box.x + box.width / 2, box.y + box.height * 0.74, {
				steps: 9,
			});
			await p.mouse.up();
			assert.match(await p.innerText("#note"), /F♯4/);
			if (i === 2) {
				await p.getByText("Overdrive", { exact: true }).click();
				for (const s of await p.locator("#controls input").all())
					await s.press("ArrowLeft");
			}
		}
		await p.click("#record");
		for (let j = 0; j < (await pads.count()); j++) {
			const el = pads.nth(j);
			const label = (await el.getAttribute("aria-label")).split(" ")[0];
			await el.press("Enter");
			assert((await p.innerText("#note")).startsWith(label));
			await wait(105);
			const peak = await p.evaluate(() => window.peak());
			data.audio.push([i, j, peak]);
			assert(peak > 0.0001);
		}
		if ((await p.innerText("#record")) === "■ Finish") await p.click("#record");
		await p.click("#angle");
		await wait(270);
		await p.click("#angle");
	}
	console.log("notes", data.audio.length);
	assert.equal(await p.locator(".track").count(), 4);
	await p.click("#listen");
	await wait(800);
	await shot("layers");
	await p.locator(".track button").first().click();
	await wait(420);
	await p.click("#listen");
	await p.locator(".track button").nth(1).click();
	assert.equal(await p.locator(".track").count(), 3);
	await axe("room with score");
	for (let i = 0; i < 16; i++) {
		await p
			.locator("#tabs button")
			.nth(i % 4)
			.click();
		await wait(55);
	}
	await cdp.send("HeapProfiler.collectGarbage");
	data.afterMiB = await heap();
	await p.click(".trial");
	assert.equal(await p.inputValue("#choice"), "Drums");
	await p.click("form button");
	assert((await p.locator("form input:invalid").count()) > 0);
	await p.fill("form input:first-of-type >> nth=0", "Alex Example");
	await p.fill("input[type=email]", "alex@example.com");
	await axe("trial");
	await p.click("form button");
	assert(await p.isVisible("#confirmation"));
	assert(!(await p.isVisible("form")));
	await shot("confirmation");
	await p.keyboard.press("Escape");
	await p.click("#both");
	await wait(250);
	await shot("octaves");
	await p.evaluate(() => rec.stop());
	await p.waitForFunction(() => window.bytes);
	await writeFile(
		"evidence/notes.webm",
		Buffer.from(await p.evaluate(() => window.bytes)),
	);
	data.perf = await p.evaluate(() => ({
		...stats,
		events: stats.events.sort((a, b) => b - a).slice(0, 8),
		transfer: performance
			.getEntriesByType("resource")
			.reduce((a, e) => a + e.transferSize, 0),
	}));
	for (const width of [1440, 1024, 820, 768, 390, 320]) {
		await p.setViewportSize({ width, height: 844 });
		await p.evaluate(() => scrollTo(0, 0));
		await wait(230);
		assert(
			await p.evaluate(
				() =>
					document.documentElement.scrollWidth <= innerWidth &&
					document.querySelector("#sculpture canvas").height > 0,
			),
		);
	}
	await p.tap("#toggle");
	await p.tap("nav a");
	await wait(300);
	await p.locator("#pads button").first().tap();
	await p.locator("#tabs button").first().tap();
	await p.locator("#pads button").first().tap();
	assert.match(await p.innerText("#note"), /C4/);
	await axe("320");
	const q = await b.newPage();
	await q.addInitScript(() => {
		const fn = HTMLCanvasElement.prototype.getContext;
		HTMLCanvasElement.prototype.getContext = function (type, ...args) {
			return type.startsWith("webgl") ? null : fn.call(this, type, ...args);
		};
	});
	await q.route("**/*.mp3", (r) => r.abort());
	await q.goto(url);
	await q.click("a.cta");
	await q.waitForSelector("#pads.lite");
	await q.waitForTimeout(850);
	await q.keyboard.press("a");
	assert.match(await q.innerText("#note"), /C4/);
	await q.screenshot({ path: "evidence/fallback.png" });
	data.fallback = true;
	const s = await b.newPage();
	await s.addInitScript(observe);
	const sc = await s.context().newCDPSession(s);
	await sc.send("Network.enable");
	await sc.send("Network.setCacheDisabled", { cacheDisabled: true });
	await sc.send("Network.emulateNetworkConditions", {
		offline: false,
		latency: 100,
		downloadThroughput: 190000,
		uploadThroughput: 90000,
	});
	await s.goto(url);
	await s.waitForSelector("#sculpture canvas");
	await s.waitForTimeout(700);
	data.slow = await s.evaluate(() => ({
		...stats,
		readyAt: Math.round(performance.now()),
	}));
	console.log(data.perf, data.slow);
} finally {
	await b.close();
	await writeFile("evidence/checks.json", JSON.stringify(data, null, 2));
}
for (const engine of ["firefox", "webkit"]) {
	let browser;
	try {
		browser = await start(engine);
		const pg = await browser.newPage({ reducedMotion: "reduce" });
		pg.setDefaultTimeout(7000);
		await pg.goto(url);
		await pg.click("a.cta");
		await pg.waitForTimeout(800);
		await pg.keyboard.press("a");
		assert.match(await pg.innerText("#note"), /C4/);
		await pg.click(".trial");
		assert(await pg.isVisible("dialog"));
		data.engines[engine] = {
			readoutAndTrial: true,
			webAudio: await pg.evaluate(() => typeof AudioContext !== "undefined"),
		};
	} catch (e) {
		data.engines[engine] = String(e).slice(0, 180);
	} finally {
		await browser?.close();
	}
}
console.log(data.engines);
await writeFile("evidence/checks.json", JSON.stringify(data, null, 2));
assert.deepEqual(data.errors, []);
