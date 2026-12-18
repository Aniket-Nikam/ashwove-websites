import { browser } from "../browser.mjs";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
const s = JSON.parse(readFileSync(process.env.ASHWOVE_STAGING_SECRETS)),
	[username, password] = Buffer.from(s.STAGING_AUTH.slice(6), "base64")
		.toString()
		.split(":");
const pages = process.argv.includes("--pages");
const origin = pages
		? "https://ashwove.pages.dev"
		: "https://ashwove-contact-staging.ashwovestudio.workers.dev",
	result = [],
	label = "portfolio-timing-" + Date.now();
mkdirSync("review", { recursive: true });
console.log("Evidence: review/" + label + ".json");
// Frame tuples contain count, p50, p95, maximum and count over 50 ms.
const stats = (arr) => {
	arr.sort((a, b) => a - b);
	return [
		arr.length,
		...[0.5, 0.95, 1].map((v) =>
			Math.round(arr[Math.ceil(v * arr.length) - 1] || 0),
		),
		arr.filter((n) => n > 50).length,
	];
};
try {
	for (const width of pages ? [1440, 768, 390, 320] : [1440, 390])
		for (const id of ["little-rill", "frequency", "vellum"]) {
			const ctx = await browser.newContext({
				viewport: { width, height: width <= 390 ? 844 : 900 },
				isMobile: width <= 390,
				hasTouch: width <= 390,
				httpCredentials: { username, password, origin },
			});
			const p = await ctx.newPage();
			p.setDefaultTimeout(16000);
			const errors = [];
			p.on("pageerror", (e) => errors.push(e.message));
			p.on("response", (r) => {
				if (r.status() >= 400)
					errors.push([r.status(), new URL(r.url()).pathname]);
			});
			await p.addInitScript(() => {
				const now = () => performance.timeOrigin + performance.now();
				window.times = {};
				window.framesSeen = [];
				function frame() {
					framesSeen.push(now());
					requestAnimationFrame(frame);
				}
				requestAnimationFrame(frame);
				document.addEventListener("gardenready", () => (times.garden = now()));
				if (window === top) {
					document.addEventListener(
						"click",
						(e) => {
							if (e.target.closest(".action")) window.times = { click: now() };
							if (e.target.closest(".return")) times.back = now();
						},
						true,
					);
					window.addEventListener("message", (e) => {
						if (e.data?.type === "ash-ready") times.ready = now();
					});
					new MutationObserver(() => {
						const d = document.querySelector("dialog");
						if (d?.dataset.state) times[d.dataset.state] ??= now();
						else if (times.back) times.returned ??= now();
					}).observe(document, {
						childList: true,
						attributes: true,
						attributeFilter: ["data-state"],
						subtree: true,
					});
				}
			});
			try {
				await p.goto(origin + "/#" + id);
				for (let visit = 0; visit < 3; visit++) {
					await p.locator("#" + id + " .action").click();
					await p.waitForSelector(
						"dialog[data-state=open],dialog[data-state=error]",
					);
					if ((await p.locator("dialog").getAttribute("data-state")) !== "open")
						throw Error("fallback");
					const f = p.frames()[1];
					const expected =
						"https://ashwove-" +
						id.replace("little-", "") +
						(pages ? "-compare" : "-staging") +
						".ashwovestudio.workers.dev/";
					if (!f?.url().startsWith(expected))
						throw Error("Unexpected preview origin");
					const child = await f.evaluate(() => {
						const nav = performance.getEntriesByType("navigation")[0];
						return {
							start: performance.timeOrigin,
							docStart: nav.requestStart,
							docEnd: nav.responseStart,
							dcl: nav.domContentLoadedEventEnd,
							garden: times.garden,
							frames: framesSeen,
							assets: performance
								.getEntriesByType("resource")
								.map((a) => [
									new URL(a.name).pathname.split("/").at(-1),
									Math.round(a.startTime),
									Math.round(a.responseEnd),
									a.transferSize,
								]),
						};
					});
					await p.getByRole("button", { name: "Back to Ashwove" }).click();
					await p.waitForSelector("dialog", { state: "detached" });
					const [t, frames] = await p.evaluate(() => [times, framesSeen]);
					const diff = (a, b = t.click) => Math.round(a - b);
					const intervals = (arr, start, end) =>
						stats(
							arr
								.slice(1)
								.flatMap((n, i) =>
									n >= start && n <= end ? [n - arr[i]] : [],
								),
						);
					const a = {
						width,
						id,
						visit,
						html: diff(child.start + child.docEnd),
						ttfb: diff(child.docEnd, child.docStart),
						dcl: diff(child.start + child.dcl),
						garden: diff(child.garden),
						ready: diff(t.ready),
						open: diff(t.open),
						back: diff(t.returned, t.back),
						enter: intervals(frames, t.entering, t.open),
						inner: intervals(child.frames, t.entering, t.open),
						exit: intervals(frames, t.back, t.returned),
						kb: Math.round(child.assets.reduce((v, r) => v + r[3], 0) / 1024),
						errors: [...errors],
						assets: child.assets,
					};
					if (
						!t.ready ||
						!t.open ||
						!t.returned ||
						new URL(p.url()).hash !== "#" + id ||
						errors.length
					)
						throw Error("Incomplete navigation or request error");
					result.push(a);
					console.log(width, id, visit, a.html, a.ready, a.open, a.kb, a.enter);
				}
				if (pages && id === "little-rill") {
					await p.locator("#little-rill .action").click();
					await p.waitForSelector("dialog[data-state=open]");
					const school = p.frames()[1];
					if (width < 960) await school.locator(".menu-toggle").click();
					await school
						.locator('a[href*="plan-a-visit"]:visible')
						.first()
						.click();
					await school.waitForURL("**/plan-a-visit/");
					await school.waitForSelector("#visit-form");
					await p.getByRole("button", { name: "Back to Ashwove" }).click();
					await p.waitForSelector("dialog", { state: "detached" });
					if (new URL(p.url()).hash !== "#little-rill" || errors.length)
						throw Error("Planner return failed");
				}
			} catch (e) {
				process.exitCode = 1;
				console.log(id, e.message.slice(0, 125));
				result.push({ width, id, error: e.message.slice(0, 150), errors });
			} finally {
				await ctx.close();
				writeFileSync(
					"review/" + label + ".json",
					JSON.stringify(result, null, 2),
				);
			}
		}
} finally {
	await browser.close();
}
