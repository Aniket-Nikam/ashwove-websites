import test from "node:test";
import assert from "node:assert/strict";
import { destinations, decorate } from "./portfolio.mjs";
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
