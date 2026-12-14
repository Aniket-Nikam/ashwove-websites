// Server-only. Do not mount until a trusted rate limiter and durable queue exist.
const limits = {
  Goal: 2000,
  Name: 180,
  Email: 180,
  "Business type": 120,
  Budget: 100,
  Timeframe: 180,
  Website: 32,
  Package: 32,
  URL: 500,
  Currency: 3,
  Reference: 32,
};
const choices = [
  "Booking integration",
  "Editable content",
  "Custom interactions",
  "Performance improvements",
  "Optional care",
];
const packages = [
  "Homepage refresh",
  "Starter",
  "Professional",
  "Advanced",
  "Repairs",
  "Help me choose",
];
export function validBrief(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) return false;
  for (const [key, value] of Object.entries(data)) {
    if (key === "Services") {
      if (
        !Array.isArray(value) ||
        value.length > choices.length ||
        new Set(value).size !== value.length ||
        !value.every((v) => choices.includes(v))
      )
        return false;
    } else if (
      !Object.hasOwn(limits, key) ||
      typeof value !== "string" ||
      value.length > limits[key] ||
      /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value) ||
      (key !== "Goal" && /[\r\n]/.test(value))
    )
      return false;
  }
  if (data.URL) {
    if (
      data.Website !== "Existing website" ||
      !/^https?:\/\//i.test(data.URL) ||
      !URL.canParse(data.URL)
    )
      return false;
    const url = new URL(data.URL);
    if (url.username || url.password) return false;
  }
  if (data.Package && !packages.includes(data.Package)) return false;
  if (
    data.Website === "New website" &&
    ["Repairs", "Homepage refresh"].includes(data.Package)
  )
    return false;
  if (
    data.Reference &&
    !["little-rill", "frequency", "vellum"].includes(data.Reference)
  )
    return false;
  if (data.Currency && !/^[a-z]{3}$/i.test(data.Currency)) return false;
  return (
    !!data.Name?.trim() &&
    !!data.Goal?.trim() &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.Email ?? "") &&
    (!data.Website ||
      ["New website", "Existing website", "Still deciding"].includes(
        data.Website,
      ))
  );
}

export async function intake(request, trustedClientKey, config) {
  const reply = (status) =>
    new Response(null, { status, headers: { "Cache-Control": "no-store" } });
  if (
    !config?.origin?.startsWith("https://") ||
    !config?.allow ||
    !config?.enqueue ||
    !trustedClientKey
  )
    return reply(503);
  if (request.method !== "POST") return reply(405);
  if (
    request.headers.get("origin") !== config.origin ||
    new URL(request.url).origin !== config.origin
  )
    return reply(403);
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json")
    return reply(415);
  try {
    if (!(await config.allow(trustedClientKey))) return reply(429);
  } catch {
    return reply(503);
  }
  let data;
  try {
    const reader = request.body.getReader(),
      bytes = new Uint8Array(16384);
    let n = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (n + value.length > bytes.length) {
        await reader.cancel();
        return reply(413);
      }
      bytes.set(value, n);
      n += value.length;
    }
    data = JSON.parse(
      new TextDecoder("utf-8", { fatal: true }).decode(bytes.subarray(0, n)),
    );
  } catch {
    return reply(400);
  }
  if (!validBrief(data)) return reply(422);
  // Only acknowledge durable queue acceptance. The worker must treat all fields as plain text.
  try {
    return reply((await config.enqueue(data)) === true ? 202 : 503);
  } catch {
    return reply(503);
  }
}
