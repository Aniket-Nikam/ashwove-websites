import test from "node:test";
import assert from "node:assert/strict";
import { destinations, decorate } from "./portfolio.mjs";
test("install entry before blocking styles and keep departure handlers on inner pages", () => {
  const sites = destinations({}, true);
  const html = '<head><link rel="stylesheet" href="/theme.css"></head>';
  for (const id of ["little-rill", "vellum", "frequency"]) {
    const page = decorate(html, id, sites);
    const start = page.indexOf("ashwove-arrival");
    assert(start >= 0 && start < page.indexOf("theme.css"));
    const inner = decorate(html, id, sites, "/about/");
    assert(inner.includes("ashwove-departure"));
    assert(!inner.includes('href="/13020889.webp"'));
    assert(inner.includes("ashwove-nav.js"));
  }
  assert(decorate(html, "vellum", sites).includes('href="/13020889.webp"'));
});

test("retain the garden preload and defer competing school artwork", () => {
  const html =
    '<head><link rel="preload" href="https://school.invalid/assets/images/garden-stage.webp"><link rel="preload" href="/stream.svg"></head>';
  const page = decorate(html, "little-rill", destinations({}, true));
  assert(page.includes("garden-stage.webp"));
  assert(
    page.includes("https://school.invalid/assets/images/giraffe-head.svg"),
  );
  assert(!page.includes("stream.svg"));
});

test("require four distinct HTTPS origins outside local mode", () => {
  const env = {
    ASHWOVE_STUDIO: "https://studio.invalid",
    ASHWOVE_VELLUM: "https://beauty.invalid",
    ASHWOVE_FREQUENCY: "https://music.invalid",
    ASHWOVE_LITTLE_RILL: "https://school.invalid",
  };
  const sites = destinations(env);
  for (const value of [
    undefined,
    "http://studio.invalid",
    "https://music.invalid",
    "https://studio.invalid/path",
  ])
    assert.throws(() => destinations({ ...env, ASHWOVE_STUDIO: value }));
  const page = decorate(
    '<html><head><meta property="og:url" content="http://127.0.0.1:8176/player.html"></head></html>',
    "frequency",
    sites,
  );
  assert(!page.includes("127.0.0.1"));
  assert(page.includes("https://music.invalid/player.html"));
  assert(page.includes('data-project="frequency"'));
  assert(
    !decorate("<head></head>", "studio", sites).includes("ashwove-nav.js"),
  );
});

test("share the same artwork on both sides without a title screen", () => {
  const sites = destinations({}, true);
  const html = "<head></head>";
  const studio = decorate(html, "studio", sites);
  for (const id of ["frequency", "vellum", "little-rill"]) {
    const demo = decorate(html, id, sites);
    const code = demo.match(/<script>(.*?)<\/script>/s)?.[1];
    assert(code);
    const preview = JSON.parse(
      code.slice(code.lastIndexOf('{"' + id + '":'), code.lastIndexOf(")")),
    )[id];
    assert.equal(
      Buffer.from(preview, "base64").toString("ascii", 8, 12),
      "WEBP",
    );
    assert(studio.includes(preview));
    assert(!code.includes("sheet.textContent"));
  }
});
