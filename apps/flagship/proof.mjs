import { chromium } from "playwright";
import fs from "node:fs";
const browser = await chromium.launch({ executablePath: process.env.CHROME });
const host = "http://127.0.0.1:5270";
const dir = "dist/check/";
fs.mkdirSync(dir, { recursive: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const wait = (ms) => page.waitForTimeout(ms);
page.on("pageerror", (e) => console.log(e.message));
const shot = async (name) => {
  await page.screenshot({ path: dir + name + ".jpg", quality: 88 });
};
await page.goto(host);
for (const w of [1440, 390]) {
  await page.setViewportSize({ width: w, height: w === 390 ? 844 : 900 });
  for (const n of [0, 0.5, 1]) {
    await page.evaluate(
      (n) => scrollTo(0, document.querySelector(".mast").offsetHeight * n),
      n,
    );
    await wait(260);
    await shot(w + "-" + n);
  }
}
await browser.close();
