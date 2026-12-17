import { browser } from "../browser.mjs";
import { readFileSync, existsSync, mkdirSync } from "node:fs";
import { join, resolve, sep } from "node:path";
import assert from "node:assert/strict";
const root = resolve(process.argv[2]),
	base = "https://site.example.invalid";
const out = "review/launch";
mkdirSync(out, { recursive: true });
try {
	assert.equal(
		JSON.parse(readFileSync(join(root, "studio.jsonc"))).vars.SITE,
		base,
	);
	const page = await browser.newPage({
		viewport: { width: 1440, height: 900 },
	});
	const errors = [];
	page.on("pageerror", (e) => errors.push(e.message));
	page.on("console", (m) => {
		if (m.type() === "error") console.log(m.text().slice(0, 135));
	});
	await page.route("**/*", async (route) => {
		const url = new URL(route.request().url());
		const dir = {
			"site.example.invalid": "studio",
			"frequency.example.invalid": "frequency",
			"vellum.example.invalid": "vellum",
		}[url.hostname];
		if (!dir || route.request().method() !== "GET") return route.abort();
		let path = join(
			root,
			dir,
			url.pathname === "/" ? "/index.html" : url.pathname,
		);
		if (!path.startsWith(join(root, dir) + sep)) return route.abort();
		if (!existsSync(path)) path += ".html";
		if (!existsSync(path)) return route.fulfill({ status: 404 });
		const policy = readFileSync(join(root, dir, "_headers"), "utf8").match(
			/Content-Security-Policy: (.+)/,
		)[1];
		return route.fulfill({
			path,
			headers: {
				"Content-Security-Policy": policy,
				"Referrer-Policy": "strict-origin-when-cross-origin",
			},
		});
	});
	page.setDefaultTimeout(12000);
	await page.goto(base);
	await page.waitForTimeout(700);
	console.log(
		"initial artwork",
		await page.evaluate(
			() =>
				performance
					.getEntriesByType("resource")
					.filter((r) => r.name.includes("/art/")).length,
		),
	);
	for (const project of ["frequency", "vellum"]) {
		await page.locator("#" + project + " .action").click();
		await page.waitForSelector("dialog[data-state=entering]");
		await page.screenshot({ path: out + "/" + project + "-enter.jpg" });
		await page.waitForSelector("dialog[data-state=open]");
		await page.screenshot({ path: out + "/" + project + "-open.jpg" });
		await page.getByRole("button", { name: "Back to Ashwove" }).click();
		await page.waitForSelector("dialog[data-state=leaving]");
		await page.screenshot({ path: out + "/" + project + "-leave.jpg" });
		await page.waitForSelector("dialog", { state: "detached" });
		await page.screenshot({ path: out + "/" + project + "-return.jpg" });
		console.log(project, "packaged round trip");
	}
	assert.deepEqual(errors, []);
} finally {
	await browser.close();
}
