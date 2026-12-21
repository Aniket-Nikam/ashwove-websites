const { chromium } = require("playwright"),
  fs = require("fs"),
  assert = require("node:assert");
(async () => {
  const server = await require("vite").preview({
    preview: { host: "127.0.0.1", port: 5195, strictPort: true },
  });
  const b = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const url = "http://127.0.0.1:5195";
    const ctx = await b.newContext({
      viewport: { width: 1440, height: 900 },
      ...(process.env.FILM
        ? {
            recordVideo: { dir: "scratch", size: { width: 1440, height: 900 } },
          }
        : {}),
    });
    let p = await ctx.newPage();
    p.on("pageerror", (e) => console.log(e));
    p.on("console", (m) => {
      if (m.type() === "error") console.log(m.text());
    });
    const snap = async (n) =>
      p.screenshot({ path: "proof/" + n + ".jpg", quality: 91 });
    const wait = async (i) =>
      p.waitForFunction((i) => document.body.dataset.settled === String(i), i, {
        timeout: 12000,
      });
    await p.goto(url);
    await p.waitForSelector("[data-ready]", { state: "attached" });
    console.log("first", await p.evaluate(() => performance.now()));
    await wait(0);
    await snap("1440");
    if (process.env.FILM) await p.waitForTimeout(1400);
    await p.evaluate(() => {
      window.ms = [];
      let last = performance.now();
      requestAnimationFrame(function sample(t) {
        ms.push(t - last);
        last = t;
        requestAnimationFrame(sample);
      });
    });
    for (let i = 1; i <= 12; i++) {
      if (i === 1) await p.click('[aria-label="Heart"]');
      else await p.click("#next");
      if ([1, 4, 5, 9].includes(i)) {
        await p.waitForTimeout(470);
        await snap(i === 9 ? "transition" : "move-" + i);
      }
      await wait(i);
      if ([1, 4, 5, 9].includes(i)) {
        const d = p.locator("#dial");
        if (!process.env.FILM || [4, 9].includes(i)) {
          if (process.env.FILM) await p.waitForTimeout(680);
          await d.focus();
          if (process.env.FILM) {
            for (let n = 0; n < 10; n++) {
              await p.keyboard.press("PageDown");
              await p.waitForTimeout(42);
            }
          }
          await p.keyboard.press("Home");
          await p.waitForTimeout(160);
          assert.strictEqual(await d.inputValue(), "0");
          if (i === 4 || i === 9) await snap("closed-" + i);
          for (let n = 1; n <= 10; n++) {
            await p.keyboard.press("PageUp");
            if (process.env.FILM) await p.waitForTimeout(55);
          }
          await p.keyboard.press("End");
          await p.waitForTimeout(250);
          assert.strictEqual(await d.inputValue(), "100");
          await d.blur();
        }
      }
      if (i === 10) {
        for (let tone of [
          "Midnight Graphite",
          "Brushed Titanium",
          "Heritage Ivory",
        ]) {
          await p.click('[aria-label="' + tone + '"]');
          await p.waitForTimeout(550);
        }
        await p.waitForTimeout(500);
      }
      if (process.env.FILM)
        await p.waitForTimeout(i === 1 || i === 5 ? 1850 : 1050);
      await snap("s" + i);
      console.log(i, await p.evaluate(() => Math.round(performance.now())));
    }
    console.log(
      "stats",
      await p.evaluate(() => [
        ms.length,
        ms.sort((a, b) => a - b)[ms.length >> 1],
        ms[Math.floor(ms.length * 0.95)],
        performance.memory?.usedJSHeapSize,
        performance
          .getEntriesByType("resource")
          .reduce((a, b) => a + b.transferSize, 0),
      ]),
    );
    await p.click("form button");
    assert(await p.locator(":invalid").count());
    for (let [name, value] of Object.entries({
      Motorcycle: "1974 CB",
      Name: "Demo rider",
      Email: "demo@example.com",
      Brief: "Inspect valve clearances and restore tank.",
    }))
      await p.fill("[name=" + name + "]", value);
    if (process.env.FILM) await p.waitForTimeout(1400);
    let [file] = await Promise.all([
      p.waitForEvent("download"),
      p.click("form button"),
    ]);
    assert(
      fs.readFileSync(await file.path(), "utf8").includes("Heritage Ivory"),
    );
    await p.click("#next");
    await wait(0);
    if (process.env.FILM) {
      await p.waitForTimeout(1600);
      console.log(await p.video().path());
      await ctx.close();
      return;
    }
    await p.keyboard.press("ArrowRight");
    await p.keyboard.press("ArrowRight");
    await p.keyboard.press("ArrowLeft");
    await wait(1);
    await p.mouse.move(800, 500);
    await p.mouse.wheel(0, -900);
    await wait(0);
    await p.click("#contents");
    await p.click('#menu [data-go="9"]');
    await wait(9);

    await p.evaluate(() => {
      window.loss = document
        .querySelector("canvas")
        .getContext("webgl2")
        .getExtension("WEBGL_lose_context");
      window.loss.loseContext();
    });
    await p.waitForSelector("#error");
    await p.waitForTimeout(450);
    await p.evaluate(() => window.loss.restoreContext());
    await p.waitForSelector("#error", { state: "hidden" });
    await ctx.close();
    const check = await b.newPage({ viewport: { width: 1280, height: 720 } });
    await check.goto(url);
    await check.keyboard.press("Tab");
    assert(await check.locator("#skip:focus-visible").count());
    await check.keyboard.press("Enter");
    await waitSkipped();
    async function waitSkipped() {
      await check.waitForFunction(() => document.body.dataset.settled === "0");
    }
    await check.mouse.move(500, 350);
    await check.mouse.down();
    await check.mouse.move(600, 350, { steps: 6 });
    await check.mouse.up();
    await check.mouse.click(640, 350);
    await check.waitForFunction(() => document.body.dataset.page !== "0");
    await check.click("#contents");
    await check.click('#menu [data-go="4"]');
    await check.click("#service");
    assert.strictEqual(await check.inputValue("select"), "Precision service");
    await check.close();
    for (let [width, height] of [
      [320, 844],
      [390, 844],
      [768, 1024],
      [1024, 768],
      [1280, 720],
      [1920, 1080],
    ]) {
      p = await b.newPage({
        viewport: { width, height },
        hasTouch: true,
        reducedMotion: "reduce",
      });
      await p.goto(url);
      await wait(0);
      await snap(width);
      console.log(width);
      for (let i of [1, 4, 5, 9, 10, 11, 12]) {
        await p.tap("#contents");
        await p.tap('#menu [data-go="' + i + '"]');
        await wait(i);
        await snap(width + "-" + i);
      }
      await p.close();
    }
  } finally {
    await b.close();
    server.httpServer.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
