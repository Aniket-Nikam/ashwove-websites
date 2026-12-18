import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { browser } from "../browser.mjs";

// The browser must never pre-authenticate a project during this regression.
const studio = "https://ashwove-contact-staging.ashwovestudio.workers.dev";
try {
	const { STAGING_AUTH } = JSON.parse(
		readFileSync(process.env.ASHWOVE_STAGING_SECRETS, "utf8"),
	);
	const auth = Buffer.from(STAGING_AUTH.slice(6), "base64").toString();
	const colon = auth.indexOf(":");
	assert.ok(colon > 0);
	for (const width of [1440, 390]) {
		for (const id of ["frequency", "vellum", "little-rill"]) {
			const origin = studio.replace(
				"-contact-",
				"-" + id.replace("little-", "") + "-",
			);
			assert.equal((await fetch(origin, { redirect: "error" })).status, 401);
			const ctx = await browser.newContext({
				viewport: { width, height: width === 1440 ? 900 : 844 },
				isMobile: width < 500,
				hasTouch: width < 500,
				httpCredentials: {
					origin: studio,
					username: auth.slice(0, colon),
					password: auth.slice(colon + 1),
				},
			});
			try {
				const p = await ctx.newPage(),
					errors = [];
				p.on("pageerror", (e) => errors.push(e.message));
				p.on("response", (r) => {
					if (r.status() >= 400)
						errors.push([r.status(), new URL(r.url()).pathname]);
				});
				await p.goto(studio + "/#" + id);
				for (let i = 1; i <= 2; i++) {
					await p.locator("#" + id + " .action").click();
					const dialog = p.locator("dialog");
					await p.waitForSelector(
						"dialog[data-state=open], dialog[data-state=error]",
						{ timeout: 15000 },
					);
					assert.equal(
						await dialog.getAttribute("data-state"),
						"open",
						id + " preview failed",
					);
					const frame = p
						.frames()
						.find((f) => f.url().startsWith(origin + "/"));
					assert.ok(frame);
					const art = frame
						.locator(
							{
								frequency: ".lift img",
								vellum: ".mirror .lens",
								"little-rill": ".paper-theatre[data-ready=true]",
							}[id],
						)
						.first();
					await art.waitFor({ state: "visible" });
					if (id === "little-rill")
						await art.evaluate((el) =>
							Promise.all(
								[...el.querySelectorAll("img")].map((i) => i.decode()),
							).then(() => true),
						);
					await p.getByRole("button", { name: "Back to Ashwove" }).click();
					await dialog.waitFor({ state: "detached" });
					assert.equal(new URL(p.url()).hash, "#" + id);
					assert.deepEqual(errors, []);
					console.log(width, id, i, "entry and return passed");
				}
			} finally {
				await ctx.close();
			}
		}
	}
} finally {
	await browser.close();
}
