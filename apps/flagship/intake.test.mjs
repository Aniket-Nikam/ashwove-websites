import test from "node:test";
import assert from "node:assert/strict";
import { intake } from "./intake.mjs";
test("intake fails closed and accepts only a validated queued brief", async () => {
  const origin = "https://preview.invalid";
  const brief = {
    Name: "Example",
    Email: "alex@example.com",
    Goal: "Test",
    Services: ["Starter"],
  };
  let calls = 0;
  const cfg = {
    origin,
    allow: () => true,
    enqueue: () => {
      calls++;
      return true;
    },
  };
  const post = async (data = brief, config = cfg, source = origin) =>
    (
      await intake(
        new Request(origin + "/api/enquiry", {
          method: "POST",
          headers: { origin: source, "content-type": "application/json" },
          body: JSON.stringify(data),
        }),
        "test",
        config,
      )
    ).status;
  assert.equal(await post(brief, null), 503);
  assert.equal(await post(brief, cfg, "https://other.invalid"), 403);
  assert.equal(await post(brief, { ...cfg, allow: () => false }), 429);
  assert.equal(await post({ ...brief, Goal: "x".repeat(17000) }), 413);
  for (const bad of [
    { Goal: " " },
    { Name: "x\ny" },
    { Email: "bad" },
    { Services: ["invalid"] },
    { extra: true },
  ])
    assert.equal(await post({ ...brief, ...bad }), 422);
  assert.equal(await post(brief, { ...cfg, enqueue: () => false }), 503);
  assert.equal(calls, 0);
  assert.equal(await post(), 202);
  assert.equal(calls, 1);
});
