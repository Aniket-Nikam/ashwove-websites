// Shared HTML adapter for the four origins. Production must supply all four.
import { previews } from "./previews.mjs";
import { arrive } from "./arrival.mjs";
const ids = ["studio", "frequency", "vellum", "little-rill"];
export function destinations(env, local = false) {
  const sites = {};
  ids.forEach((id, i) => {
    const key = "ASHWOVE_" + id.toUpperCase().replaceAll("-", "_");
    const url = new URL(local ? "http://127.0.0.1:" + (5210 + i) : env[key]);
    if ((!local && url.protocol !== "https:") || url.href !== url.origin + "/")
      throw Error("Expected an origin for " + key);
    sites[id] = url.origin;
  });
  if (new Set(Object.values(sites)).size !== ids.length)
    throw Error("Each experience needs its own origin");
  return sites;
}
export function decorate(html, id, sites, path = "/") {
  if (!ids.includes(id)) throw Error("Unknown project");
  if (id === "frequency")
    html = html.replaceAll("http://127.0.0.1:8176", sites.frequency);
  const data = encodeURIComponent(JSON.stringify(sites));
  html = html.replace(
    /<head\b[^>]*>/i,
    (head) =>
      head +
      "<script>(" +
      arrive.toString() +
      ")(" +
      JSON.stringify(id) +
      "," +
      JSON.stringify(id === "studio" ? previews : { [id]: previews[id] }) +
      ")</script>",
  );
  if (id === "vellum" && path === "/")
    html = html.replace(
      "</head>",
      '<link rel="preload" as="image" fetchpriority="high" href="/13020889.webp"></head>',
    );
  if (id === "little-rill" && path === "/") {
    html = html.replace(
      /<link[^>]+rel=["']preload["'][^>]*(?:outdoor-discovery|stream\.svg)[^>]*>/gi,
      "",
    );
    const base = html.match(
      /(https?:\/\/[^"'\s]+\/assets\/images\/)garden-stage\.webp/,
    )?.[1];
    if (base)
      html = html.replace(
        "</head>",
        '<link rel="preload" as="image" media="(min-width:651px)" href="' +
          base +
          'giraffe-head.svg"></head>',
      );
  }
  return html.replace(
    /<head\b[^>]*>/i,
    (head) =>
      head +
      '<meta name="ashwove-sites" content="' +
      data +
      '">' +
      (id === "studio"
        ? ""
        : '<script defer data-project="' +
          id +
          '" src="/ashwove-nav.js"></script>'),
  );
}
