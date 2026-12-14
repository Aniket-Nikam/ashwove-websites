// Temporary, authenticated review gateway. No incoming headers, cookies or
// query strings are passed through to the CMS.
import http from "node:http";
import { timingSafeEqual, randomBytes } from "node:crypto";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { open } from "node:fs/promises";
import { pipeline } from "node:stream/promises";
import { execFileSync } from "node:child_process";
import { gzipSync } from "node:zlib";
import { destinations } from "./portfolio.mjs";
const local = destinations({}, true);
const paths = {
  studio: "",
  frequency: "/frequency/",
  vellum: "/vellum/",
  "little-rill": "/little-rill/",
};
const revision = execFileSync("git", ["rev-parse", "HEAD"], {
  cwd: import.meta.dirname,
  encoding: "utf8",
}).trim();
const file = new URL(
  "../../../evidence/flagship/Review-access.txt",
  import.meta.url,
);
if (!existsSync(file))
  writeFileSync(
    file,
    "Username: review\nPassword: " +
      randomBytes(24).toString("base64url") +
      "\n",
    { flag: "wx", mode: 0o600 },
  );
const password = readFileSync(file, "utf8").match(
  /Password: ([\w-]{32})\s*$/,
)?.[1];
if (!password) throw Error("Invalid access file");
const auth = Buffer.from(
  "Basic " + Buffer.from("review:" + password).toString("base64"),
);
let requests = 0,
  bytes = 0;
const expiry = Date.now() + 7 * 86400000;
function route(p) {
  if (p === "/little-rill/wp-includes/js/wp-emoji-release.min.js")
    return ["little-rill", p.slice(12)];
  if (/^\/\d+\.webp$/.test(p)) return ["vellum", p];
  if (
    /^\/little-rill\/wp-content\/uploads\/2026\/12\/(?:making|stories|outdoor-discovery|discovery-corner)\.webp$/.test(
      p,
    )
  )
    return ["little-rill", p.slice(12)];
  if (
    /^\/(?:work\/(?:frequency|vellum|little-rill)|enquiry|privacy|ashwove-nav\.js|(?:assets\/)?[\w-]+\.(?:js|css|webp|svg|woff2|txt))?$/.test(
      p,
    )
  )
    return ["studio", p];
  if (
    /^\/frequency\/(?:(?:index|player|design)\.html|[\w-]+\.(?:js|css|svg|ico|webp|jpg|png|mp3))?$/.test(
      p,
    )
  )
    return ["frequency", p.slice(10)];
  if (
    /^\/vellum\/(?:treatments|colour-atelier|studio|appointments|mark\.svg|assets\/[\w-]+\.(?:js|css|woff2?))?$/.test(
      p,
    )
  )
    return ["vellum", p.slice(7)];
  if (
    /^\/little-rill\/(?:(?:about|programmes|learning-spaces|plan-a-visit|privacy)\/|wp-content\/themes\/little-rill\/assets\/(?:[\w-]+\/)*[\w-]+\.(?:svg|webp|css|js|woff2?|jpg|png))?$/.test(
      p,
    )
  )
    return ["little-rill", p.slice(12)];
}
function adapt(text, id, path) {
  // Match navigation opt-in for history traversal between the demos and studio.
  if (id === "studio")
    text = text.replace(
      "</head>",
      "<style>@view-transition{navigation:auto}</style></head>",
    );
  if (id === "vellum" && text.includes("</head>"))
    text = text.replace(
      "</head>",
      "<style>@view-transition{navigation:auto}</style><script>addEventListener('pagereveal', e => { e.viewTransition?.ready.catch(() => {}); e.viewTransition?.skipTransition() })</script></head>",
    );
  if (id === "little-rill")
    text = text.replace(
      /<script type="speculationrules">[\s\S]*?<\/script>/g,
      "",
    );
  if (id === "frequency")
    text = text
      .replaceAll('href="/favicon', 'href="/frequency/favicon')
      .replaceAll('href="/touch.png', 'href="/frequency/touch.png');
  if (id === "vellum" && path.endsWith(".js")) {
    // Scope the two home links and route table in the verified VELLUM build.
    if (!text.includes('["/","/treatments"'))
      throw Error("Review Vellum routing");
    return text
      .replace('["/","/treatments"', '["/vellum/","/treatments"')
      .replace(/(href:\w+\()"\x2f"(\))/g, '$1"/vellum/"$2')
      .replace(
        /"\/(treatments|colour-atelier|studio|appointments)\b/g,
        '"/vellum/$1',
      );
  }
  if (id === "vellum")
    text = text
      .replaceAll("/assets/", "/vellum/assets/")
      .replaceAll('"/mark.svg"', '"/vellum/mark.svg"');
  return text
    .replace(
      encodeURIComponent(JSON.stringify(local)),
      encodeURIComponent(JSON.stringify(paths)),
    )
    .replace(/<link\b[^>]*(?:wp-json|xmlrpc\.php|shortlink)[^>]*>/gi, "")
    .replaceAll(local.frequency, "/frequency")
    .replaceAll(local["little-rill"], "/little-rill")
    .replaceAll("http:\\/\\/127.0.0.1:5213", "\\/little-rill")
    .replaceAll("/wp-admin/admin-ajax.php", "/sample-visit");
}
async function handle(req, res) {
  const h = req.headers;
  res.setHeader("X-Robots-Tag", "noindex, nofollow, noarchive");
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; worker-src 'self' blob:; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; object-src 'none'; form-action 'self'",
  );
  if (
    h.host !== "127.0.0.1:5220" &&
    (h["x-forwarded-proto"] !== "https" ||
      !/^[-a-z0-9]+\.ngrok-free\.(?:app|dev)$/.test(h.host))
  )
    return res.writeHead(403).end();
  const token = Buffer.from(h.authorization || "");
  if (token.length !== auth.length || !timingSafeEqual(token, auth))
    return res
      .writeHead(401, { "WWW-Authenticate": 'Basic realm="Ashwove review"' })
      .end();
  if (++requests > 10000 || bytes > 450e6 || Date.now() > expiry)
    return res.writeHead(503).end("Review closed");
  res.setHeader("X-Review-Revision", revision);
  const p = req.url.split("?")[0];
  // Only the reviewed export is available. Never serve the evidence directory.
  if (p === "/walkthrough.mp4" && ["GET", "HEAD"].includes(req.method)) {
    const movie = new URL(
      "../../../evidence/flagship/Ashwove-Reweave.mp4",
      import.meta.url,
    );
    if (!existsSync(movie)) return res.writeHead(404).end();
    const file = await open(movie, "r");
    try {
      const { size } = await file.stat();
      const match = /^bytes=(\d*)-(\d*)$/.exec(h.range || "");
      const start = !match
        ? 0
        : match[1]
          ? Number(match[1])
          : Math.max(0, size - Number(match[2]));
      const end =
        match?.[1] && match[2]
          ? Math.min(size - 1, Number(match[2]))
          : size - 1;
      if (start > end || (h.range && !match))
        return res.writeHead(416, { "Content-Range": "bytes */" + size }).end();
      if (match)
        res.setHeader("Content-Range", `bytes ${start}-${end}/${size}`);
      res.writeHead(match ? 206 : 200, {
        "Content-Type": "video/mp4",
        "Content-Length": end - start + 1,
        "Accept-Ranges": "bytes",
      });
      if (req.method === "HEAD") return res.end();
      const stream = file.createReadStream({ start, end });
      stream.on("data", (chunk) => {
        bytes += chunk.length;
      });
      await pipeline(stream, res);
    } finally {
      await file.close();
    }
    return;
  }
  let [id, path] = route(p) || [];
  const headers = {},
    options = {
      headers,
      redirect: "manual",
      signal: AbortSignal.timeout(15000),
    };
  if (req.method === "POST") {
    if (
      p !== "/little-rill/sample-visit" ||
      h.origin !==
        (h.host === "127.0.0.1:5220" ? "http://" : "https://") + h.host ||
      !(Number(h["content-length"]) <= 4096)
    )
      return res.writeHead(403).end();
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const input = await new Response(Buffer.concat(chunks), {
      headers: { "content-type": h["content-type"] },
    }).formData();
    const request_id = input.get("request_id");
    if (input.get("website") || !/^[a-f0-9-]{36}$/i.test(request_id))
      return res.writeHead(422).end();
    const programme = input.get("programme"),
      visit_preference = input.get("visit_preference"),
      _wpnonce = input.get("_wpnonce");
    if (
      !/^[a-z0-9]{10}$/.test(_wpnonce) ||
      ![
        "Little explorers (ages 3–4)",
        "Growing together (ages 4–5)",
        "Help me choose",
      ].includes(programme) ||
      !["A morning visit", "An afternoon visit"].includes(visit_preference)
    )
      return res.writeHead(422).end();
    id = "little-rill";
    path = "/wp-admin/admin-ajax.php";
    options.method = "POST";
    options.body = new URLSearchParams({
      action: "little_rill_visit",
      little_rill_visit: "1",
      request_id,
      _wpnonce,
      programme,
      visit_preference,
    });
    headers.origin = local[id];
  } else if (!["GET", "HEAD"].includes(req.method))
    return res.writeHead(405).end();
  if (!id) return res.writeHead(404).end();
  if (path.endsWith(".mp3") && /^bytes=\d*-\d*$/.test(h.range))
    headers.range = h.range;
  const r = await fetch(local[id] + path, options);
  if (!r.ok && req.method !== "POST")
    return res.writeHead(r.status === 404 ? 404 : 502).end();
  const type = r.headers.get("content-type") || "";
  if (req.method === "POST" && !type.includes("application/json"))
    return res.writeHead(502).end();
  res.setHeader("Content-Type", type);
  for (const k of ["accept-ranges", "content-range"])
    if (r.headers.has(k)) res.setHeader(k, r.headers.get(k));
  let data = Buffer.from(await r.arrayBuffer());
  if (/html|css|javascript|svg/.test(type)) {
    if (type.includes("html") || id === "vellum")
      data = Buffer.from(adapt(data.toString(), id, path));
    if (/\bgzip\b/.test(h["accept-encoding"])) {
      data = gzipSync(data);
      res.setHeader("Content-Encoding", "gzip");
      res.setHeader("Vary", "Accept-Encoding");
    }
  }
  if (!type.includes("html") && req.method !== "POST")
    res.setHeader("Cache-Control", "private, max-age=900");
  bytes += data.length;
  res.writeHead(r.status, { "Content-Length": data.length }).end(data);
}
http
  .createServer((req, res) =>
    handle(req, res).catch(() => {
      if (res.headersSent) res.destroy();
      else res.writeHead(502).end();
    }),
  )
  .listen(5220, "127.0.0.1", () =>
    console.log(revision, new Date(expiry).toISOString()),
  );
