import { browser } from "./browser.mjs";
const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
p.setDefaultTimeout(12000);
await p.addInitScript(() => {
	window.long = [];
	new PerformanceObserver((l) =>
		long.push(...l.getEntries().map((e) => Math.round(e.duration))),
	).observe({ type: "longtask", buffered: true });
});
await p.goto("http://127.0.0.1:4310");
await p.waitForTimeout(500);
await p.screenshot({ path: "review/after.png" });
console.log(
	await p.evaluate(async () => {
		const stats = {};
		stats.load = performance.getEntriesByType("navigation")[0].loadEventEnd;
		stats.heap = [performance.memory?.usedJSHeapSize];
		for (const key of ["stroke", "work", "reverse"]) {
			let prev = 0,
				frames = [];
			const t = performance.now();
			while (performance.now() - t < 2600) {
				const now = await new Promise(requestAnimationFrame);
				const u = (now - t) / 2600;
				scrollTo(
					0,
					key === "stroke"
						? u * 620
						: key === "work"
							? 620 + u * 3600
							: 4200 * (1 - u),
				);
				if (prev) frames.push(now - prev);
				prev = now;
			}
			frames.sort((a, b) => a - b);
			stats[key] = [
				frames.length,
				frames[Math.floor(frames.length * 0.5)],
				frames[Math.floor(frames.length * 0.95)],
				frames.filter((n) => n > 50).length,
			];
			stats.heap.push(performance.memory?.usedJSHeapSize);
		}
		stats.long = window.long;
		return stats;
	}),
);
await browser.close();
