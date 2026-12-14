// Loopback review only. Serve existing builds in place, without copying media.
import http from "node:http";
import { createReadStream } from "node:fs";
import { stat, readFile } from "node:fs/promises";
import { resolve, extname } from "node:path";
import { homedir } from "node:os";
import { destinations, decorate } from "./portfolio.mjs";
const sites = destinations({}, true);
const root = import.meta.dirname;
// Keep each running review on its own toolbar and build.
const toolbar = await readFile(resolve(root, "ashwove-nav.js"));
const motion = process.argv.includes("--motion");
const candidate = motion || process.argv.includes("--candidate");
if (candidate)
  Object.keys(sites).forEach((id, i) => {
    sites[id] = "http://127.0.0.1:" + ((motion ? 5250 : 5230) + i);
  });
if (process.argv.includes("--edition"))
  Object.keys(sites).forEach(
    (id, i) => (sites[id] = "http://127.0.0.1:" + (5270 + i)),
  );
const dirs = {
  studio: resolve(
    root,
    motion ? "dist/motion" : candidate ? "dist/candidate" : "dist",
  ),
  frequency:
    process.env.FREQUENCY_DIR ||
    resolve(
      homedir(),
      ".codex/worktrees/frequency/ashwove-websites/apps/frequency-audio",
    ),
  vellum: process.env.VELLUM_DIST || resolve(root, "../../../vellum/dist"),
};
const wp = "http://127.0.0.1:8091";
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".mp3": "audio/mpeg",
  ".txt": "text/plain",
};
function page(res, html, id, path) {
  res.setHeader("Content-Type", types[".html"]);
  if (
    id === "studio" &&
    !/^\/(?:index\.html|(?:work\/(?:frequency|vellum|little-rill)|enquiry|privacy)\/?)?$/.test(
      path,
    )
  )
    res.statusCode = 404;
  res.setHeader("Cache-Control", "no-store");
  res.end(decorate(html, id, sites, path));
}
async function school(req, res, url, id) {
  const pathname = url.pathname;
  const post = req.method === "POST";
  if (
    post &&
    (!["/wp-admin/admin-ajax.php", "/plan-a-visit/", "/"].includes(pathname) ||
      req.headers.origin !== sites[id])
  )
    return res.writeHead(403).end();
  if (!post && /^\/(wp-admin|wp-login|xmlrpc)/.test(pathname))
    return res.writeHead(404).end();
  const upstream = http.request(
    wp + pathname + url.search,
    {
      method: req.method,
      headers: post
        ? {
            "Content-Type":
              req.headers["content-type"] ||
              "application/x-www-form-urlencoded",
          }
        : {},
    },
    async (response) => {
      try {
        const type =
          response.headers["content-type"] || "application/octet-stream";
        res.statusCode = response.statusCode;
        if (response.headers.location)
          res.setHeader(
            "Location",
            response.headers.location.replaceAll(wp, sites[id]),
          );
        if (!type.includes("text/html")) {
          res.setHeader("Content-Type", type);
          response.pipe(res);
          return;
        }
        let text = "";
        response.setEncoding("utf8");
        for await (const chunk of response) text += chunk;
        page(
          res,
          text
            .replaceAll(wp, sites[id])
            .replaceAll(
              wp.replaceAll("/", "\\/"),
              sites[id].replaceAll("/", "\\/"),
            ),
          id,
          pathname,
        );
      } catch {
        res.destroy();
      }
    },
  );
  upstream.on("error", () =>
    res.writeHead(502).end("Start the populated Little Rill WordPress lab."),
  );
  req.pipe(upstream);
}
async function handle(id, req, res) {
  if (req.headers.host !== new URL(sites[id]).host)
    return res.writeHead(403).end();
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  const url = new URL(req.url, sites[id]);
  if (url.pathname === "/ashwove-nav.js") {
    res.setHeader("Content-Type", types[".js"]);
    res.end(toolbar);
    return;
  }
  if (id === "little-rill") return school(req, res, url, id);
  if (!["GET", "HEAD"].includes(req.method)) return res.writeHead(405).end();
  let name = url.pathname.slice(1) || "index.html";
  if (id !== "frequency" && !extname(name)) name = "index.html";
  const type = types[extname(name)];
  if (!type || !/^(assets\/)?[a-zA-Z0-9_-]+\.[a-z0-9]+$/.test(name))
    return res.writeHead(404).end();
  const source =
    candidate &&
    id === "studio" &&
    name !== "index.html" &&
    !name.startsWith("assets/")
      ? resolve(root, "public")
      : dirs[id];
  const file = resolve(source, name);
  const { size } = await stat(file);
  if (name.endsWith(".html"))
    return page(res, await readFile(file, "utf8"), id, url.pathname);
  let start = 0,
    end = size - 1;
  const match = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || "");
  if (match) {
    if (match[1]) {
      start = Number(match[1]);
      if (match[2]) end = Math.min(Number(match[2]), end);
    } else start = Math.max(0, size - Number(match[2]));
    if (start > end)
      return res.writeHead(416, { "Content-Range": "bytes */" + size }).end();
    res.setHeader("Content-Range", "bytes " + start + "-" + end + "/" + size);
  }
  res.writeHead(match ? 206 : 200, {
    "Content-Type": type,
    "Accept-Ranges": "bytes",
    "Content-Length": end - start + 1,
  });
  if (req.method === "HEAD") return res.end();
  const stream = createReadStream(file, { start, end });
  res.on("close", () => stream.destroy());
  stream.on("error", () => res.destroy());
  stream.pipe(res);
}
for (const [id, origin] of Object.entries(sites)) {
  http
    .createServer((req, res) =>
      handle(id, req, res).catch(() => res.writeHead(404).end()),
    )
    .listen(+new URL(origin).port, "127.0.0.1", () => console.log(id, origin));
}
