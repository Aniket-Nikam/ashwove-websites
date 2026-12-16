import { browser } from "./browser.mjs";
import { rename } from "node:fs/promises";
const mobile = process.argv.includes("--mobile");
const size = mobile
	? { width: 390, height: 844 }
	: { width: 1280, height: 800 };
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
					document.querySelector(selector).getBoundingClientRect().top -
					(selector === "#frequency" ? 0 : 78);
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
		[selector, mobile ? duration * 0.73 : duration],
	);
	await wait(mobile ? 380 : 680);
}
try {
	await p.goto("http://127.0.0.1:4310");
	await wait(mobile ? 1050 : 1700);
	await p.mouse.move(1030, 240, { steps: 20 });
	for (const id of ["frequency", "vellum", "little-rill"]) {
		await scroll("#" + id, id === "frequency" ? 2450 : 1400);
		await p.locator("#" + id + " .action").click();
		await p.waitForSelector("dialog[data-state=open]");
		await wait(mobile ? 780 : 1300);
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
	await scroll(".book");
	await p.locator(".rates button").nth(2).click();
	if (mobile) await scroll("#scope");
	await wait(1400);
	if (!mobile) await scroll(".terms");
	await scroll("#studio");
	await scroll(".process>div:nth-child(2)", 1450);
	await scroll(".process>div:nth-child(4)", mobile ? 2150 : 2000);
	await scroll(".technology");
	await scroll("#start");
	await p.fill("#business", "Juniper School");
	await p.fill("#url", "https://example.org");
	await scroll("#business", 650);
	await p
		.locator("#goal")
		.pressSequentially("Help parents plan their first visit.", { delay: 42 });
	await click("Continue →");
	await wait(850);
	await click("Playful");
	await p.locator(".needs summary").click();
	await click("Our team will update the site");
	await wait(500);
	await scroll("form .needs fieldset:last-of-type", 700);
	await click("Extra pages + quote");
	await wait(520);
	await p
		.getByRole("button", { name: "Optional Care · $59/month", exact: true })
		.click();
	await wait(950);
	await click("Continue →");
	await p.fill("#time", "Spring");
	await p.fill("#email", "demo@example.org");
	await wait(800);
	await click("Review brief →");
	await wait(mobile ? 850 : 1550);
	await scroll("form .sheet section:nth-of-type(2)", 760);
	await scroll("form .sheet section:last-child", 1350);
	const download = p.waitForEvent("download");
	await click("Download brief ↓");
	await download;
	await p.getByRole("button", { name: "Edit Details", exact: true }).click();
	await p.fill("#time", "June");
	await click("Update review →");
	await wait(650);
	await scroll("footer", 1450);
	await wait(1700);
} finally {
	const file = await p.video().path();
	await ctx.close();
	await browser.close();
	await rename(file, mobile ? "review/Turn-mobile.webm" : "review/Turn.webm");
}
