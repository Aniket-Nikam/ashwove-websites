import { browser } from "./browser.mjs";
import { rename } from "node:fs/promises";
const size = { width: 1280, height: 800 };
const ctx = await browser.newContext({
	viewport: size,
	recordVideo: { dir: "review", size },
});
const p = await ctx.newPage();
p.setDefaultTimeout(12000);
const wait = (t) => p.waitForTimeout(t);
const click = (t) => p.getByText(t, { exact: true }).first().click();
async function scroll(selector, duration = 1200) {
	await p.evaluate(
		async ([selector, duration]) => {
			const y = scrollY,
				dist =
					document.querySelector(selector).getBoundingClientRect().top - 78;
			const t = performance.now();
			while (performance.now() - t < duration) {
				const time = await new Promise(requestAnimationFrame);
				scrollTo(
					0,
					y +
						(dist *
							(1 - Math.cos(Math.PI * Math.min(1, (time - t) / duration)))) /
							2,
				);
			}
		},
		[selector, duration],
	);
	await wait(680);
}
try {
	await p.goto("http://127.0.0.1:4310");
	await wait(1600);
	await p.mouse.move(1030, 240, { steps: 20 });
	for (const id of ["frequency", "vellum", "little-rill"]) {
		await scroll("#" + id, id === "frequency" ? 3100 : 1400);
		await p.locator("#" + id + " .action").click();
		await p.waitForSelector("dialog[data-state=open]");
		await wait(1300);
		await click("Back to Ashwove");
		await p.waitForSelector("dialog", { state: "detached" });
		await wait(400);
		if (id === "vellum") {
			await p.locator("#vellum .actions a").last().click();
			await wait(1150);
			await scroll(".notes");
			await wait(550);
			await click("← Back to selected work");
			await wait(1050);
		}
	}
	await scroll("#services");
	await scroll("#services details");
	await p.locator("#services summary").nth(2).click();
	await wait(1400);
	await scroll(".terms");
	await scroll("#studio");
	await scroll(".process>div:nth-child(3)");
	await scroll(".technology");
	await scroll("#start");
	await p.fill("#business", "Juniper School");
	await p.fill("#url", "https://example.org");
	await scroll("#business", 650);
	await p
		.locator("#goal")
		.pressSequentially("Help parents plan their first visit.", { delay: 42 });
	await click("Continue →");
	await click("Playful");
	await click("I need an editor");
	await scroll("form fieldset:nth-of-type(3)", 700);
	await click("Extra pages + quote");
	await click("Optional Care · $59/month");
	await wait(950);
	await click("Continue →");
	await p.fill("#time", "Spring");
	await p.fill("#email", "demo@example.org");
	await wait(800);
	await click("Review brief →");
	await wait(2000);
	await scroll("form .sheet", 700);
	await scroll("footer", 900);
	const download = p.waitForEvent("download");
	await click("Download brief ↓");
	await download;
	await wait(1300);
} finally {
	const file = await p.video().path();
	await ctx.close();
	await browser.close();
	await rename(file, "review/walk.webm");
}
