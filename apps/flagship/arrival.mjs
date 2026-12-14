// Serialized in the head of all four origins. Only known routes can initiate a handoff.
export function arrive(site, previews) {
  const sites = JSON.parse(
    decodeURIComponent(
      document.querySelector("meta[name=ashwove-sites]").content,
    ),
  );
  const studio = site === "studio";
  const home = new URL(sites.studio, location.href);
  const motion = matchMedia("(prefers-reduced-motion:reduce)");
  const animated = () =>
    !motion.matches &&
    !!Element.prototype.animate &&
    !document.documentElement.classList.contains("paused");
  const catalog = {
    frequency: ["deck.svg", "#23221f", ".hero .lift img"],
    vellum: ["portrait.webp", "#ccdffa", ".mirror"],
    "little-rill": ["garden.webp", "#f8f7f0", ".paper-theatre"],
  };
  const ids = Object.keys(catalog);
  const landing = (id) => new URL(sites[id], location.href).href;
  const cover = (id) =>
    document.querySelector("article ." + id + " .art") ??
    document.querySelector("#" + id + " .art");
  const images = new Map();
  function source(id) {
    if (!images.has(id)) {
      const img = new Image();
      img.alt = "";
      img.decoding = "sync";
      img.fetchPriority = studio ? "high" : "auto";
      img.src = new URL(
        id === "vellum" && innerWidth * devicePixelRatio > 1300
          ? "portrait-large.webp"
          : catalog[id][0],
        home,
      ).href;
      images.set(id, img);
    }
    return images.get(id);
  }
  // Both documents compose the same intermediate frame from the same artwork.
  function stage(id, incoming) {
    const tape = id === "frequency",
      lens = id === "vellum";
    const w = Math.min(
      innerWidth * (tape ? 0.79 : 0.91),
      innerHeight * (tape ? 0.76 : lens ? 0.66 : 1.06),
    );
    const h = w * (tape ? 0.8 : lens ? 1.25 : innerWidth < 740 ? 1.08 : 0.79);
    const sheet = document.createElement("div");
    sheet.id = incoming ? "ashwove-arrival" : "ashwove-departure";
    sheet.setAttribute("aria-hidden", "true");
    sheet.style.cssText =
      "position:fixed;inset:0;z-index:2147483646;overflow:hidden;isolation:isolate;pointer-events:auto";
    const paper = document.createElement("div"),
      frame = document.createElement("div");
    paper.style.cssText =
      "position:absolute;inset:0;background:" + catalog[id][1];
    const photo = source(id);
    photo.style.cssText =
      "position:absolute;inset:0;width:100%;height:100%;max-width:none;object-fit:cover;object-position:70% center;display:block";
    frame.style.cssText =
      "position:absolute;left:50%;top:50%;width:" +
      w +
      "px;height:" +
      h +
      "px;margin-left:" +
      -w / 2 +
      "px;margin-top:" +
      -h / 2 +
      "px;overflow:hidden";
    if (lens) {
      frame.style.borderRadius = "50%";
      frame.style.boxShadow =
        "0 0 0 4px #f8fcff,0 0 0 7px #9babbe,0 18px 42px #142d5e44";
      photo.style.transform = "rotate(-12deg) scale(1.18)";
    } else if (!tape) {
      frame.style.borderRadius = "50% 50% 4px 4px / 62% 62% 4px 4px";
      frame.style.boxShadow = "0 0 0 7px #fffef4,0 16px 36px #29392230";
    }
    const center = tape
      ? "rotate(-7deg)"
      : lens
        ? "rotate(12deg)"
        : "perspective(1200px) rotateX(0deg)";
    frame.style.transform = center;
    // Tiny inline versions bridge the first paint before the full image decodes.
    if (incoming && previews[id]) {
      const preview = new Image();
      preview.alt = "";
      preview.style.cssText = photo.style.cssText;
      preview.src = "data:image/webp;base64," + previews[id];
      frame.append(preview);
      photo.decode().then(
        () => preview.remove(),
        () => {},
      );
    }
    frame.append(photo);
    sheet.append(paper, frame);
    document.documentElement.append(sheet);
    let original, aperture, tick;
    // The standalone shade change also animates a full-size brightness filter.
    // Let the shared optical reveal own the initial exposure. A short duration
    // keeps the CSS animation registered so removing the hint won't restart it.
    if (incoming && lens && !studio && animated()) {
      const optics = document.createElement("style");
      optics.textContent =
        ".cover .mirror,.cover .lens,.cover .lens img.shown{will-change:transform}" +
        ".cover .lens img.shown{animation-duration:1ms}";
      sheet.append(optics);
    }
    const sequence = [];
    function remove() {
      cancelAnimationFrame(tick);
      aperture?.cancel();
      original?.cancel();
      sheet.remove();
    }
    function travel(out, target) {
      const rect = target?.getBoundingClientRect();
      const visible = rect?.width && rect.bottom > 0 && rect.top < innerHeight;
      const angle = lens
        ? 12
        : tape && visible && studio
          ? parseFloat(getComputedStyle(target).rotate) || 0
          : 0;
      const dx = visible ? rect.left + rect.width / 2 - innerWidth / 2 : 0;
      const dy = visible
        ? rect.top + rect.height / 2 - innerHeight / 2
        : innerHeight * 0.13;
      const sx = visible
        ? (studio ? target.offsetWidth : rect.width) / w
        : 0.72;
      const sy = visible
        ? (studio ? target.offsetHeight : rect.height) / h
        : 0.72;
      const end =
        "translate(" +
        dx +
        "px," +
        dy +
        "px) rotate(" +
        angle +
        "deg) scale(" +
        sx +
        "," +
        sy +
        ")";
      const duration = out ? 465 : 680;
      const opts = {
        duration,
        fill: "both",
        easing: out
          ? "cubic-bezier(.45,0,.28,1)"
          : "cubic-bezier(.23,.64,.25,1)",
      };
      const play = (node, frames) => {
        const animation = node.animate(
          out
            ? frames
                .reverse()
                .map((key) =>
                  key.offset == null ? key : { ...key, offset: 1 - key.offset },
                )
            : frames,
          opts,
        );
        sequence.push(animation);
        return animation;
      };
      play(paper, [
        { opacity: 1 },
        { opacity: 0, offset: 0.88 },
        { opacity: 0 },
      ]);
      const bend = tape
        ? "translateY(-3%) rotate(2deg) scale(.95)"
        : lens
          ? "rotate(5deg) scale(1.18)"
          : "perspective(1200px) rotateX(-11deg) translateY(-3%) scale(1.05)";
      const cross = !studio && !tape ? 0.55 : 0.78;
      const movement = play(frame, [
        { transform: center },
        { transform: bend, offset: 0.37 },
        { transform: end },
      ]);
      play(frame, [
        { opacity: 1 },
        { opacity: 1, offset: visible ? cross : 0.36 },
        { opacity: 0 },
      ]);
      // Keep the underlying object out of view while its moving counterpart
      // is away from the real footprint, including a slow outgoing navigation.
      if (visible) {
        original = play(target, [
          { opacity: 0 },
          { opacity: 0, offset: cross },
          { opacity: 1 },
        ]);
      }
      if (lens) {
        const shine = document.createElement("div");
        shine.style.cssText =
          "position:absolute;inset:0;background:linear-gradient(115deg,transparent 28%,#ffffff88 48%,transparent 64%)";
        frame.append(shine);
        play(shine, [
          { transform: "translateX(-110%)" },
          { transform: "translateX(110%)" },
        ]);
      }
      if (!studio && !tape && visible && !out) {
        const surface = lens ? target.querySelector(".lens") : target;
        aperture = surface?.animate(
          lens
            ? [
                { clipPath: "ellipse(23% 46% at 65% 61%)" },
                { clipPath: "ellipse(80% 80% at 50% 50%)" },
              ]
            : [
                { clipPath: "inset(8% 12% 0 round 50% 50% 0 0)" },
                { clipPath: "inset(0 round 0%)" },
              ],
          { duration, easing: opts.easing },
        );
      }
      if (!out && lens) {
        // A busy first paint can consume an entire wall-clock animation.
        // Bound each step of the mirror reveal and release on the outer deadline.
        if (aperture) sequence.push(aperture);
        sequence.forEach((animation) => animation.pause());
        let elapsed = 0,
          last = performance.now();
        return new Promise((resolve) => {
          const step = (now) => {
            elapsed += Math.max(0, Math.min(48, now - last));
            last = now;
            sequence.forEach((animation) => {
              animation.currentTime = Math.min(elapsed, duration);
            });
            if (elapsed >= duration) resolve();
            else tick = requestAnimationFrame(step);
          };
          tick = requestAnimationFrame(step);
        });
      }
      return movement.finished;
    }
    return { sheet, travel, remove };
  }
  const target = (id) => {
    if (!studio) return document.querySelector(catalog[id][2]);
    const art = cover(id);
    return id === "frequency" ? art?.querySelector("img") : art;
  };
  let pending;
  function clearDeparture() {
    if (!pending) return;
    clearTimeout(pending.timer);
    pending.layer?.remove();
    pending = null;
  }
  addEventListener("pagehide", clearDeparture);
  addEventListener("pageshow", (e) => {
    if (e.persisted) clearDeparture();
  });
  addEventListener("popstate", clearDeparture);
  function route(e) {
    const a = e
      .composedPath()
      .find((node) => node instanceof HTMLAnchorElement);
    if (!a || a.target || a.hasAttribute("download")) return;
    if (studio && a.classList.contains("live"))
      return ids.find((id) => a.href === landing(id));
    if (!studio && a.getRootNode().host?.localName === "ashwove-portfolio") {
      if (
        [
          new URL("/#" + site, home).href,
          new URL("/work/" + site, home).href,
        ].includes(a.href)
      )
        return site;
      return ids.find((id) => a.href === landing(id));
    }
  }
  for (const event of ["pointerover", "focusin", "pointerdown"]) {
    document.addEventListener(
      event,
      (e) => {
        const id = route(e);
        if (id && animated()) source(id);
      },
      true,
    );
  }
  document.addEventListener(
    "click",
    (e) => {
      if (
        e.defaultPrevented ||
        e.button ||
        e.ctrlKey ||
        e.altKey ||
        e.metaKey ||
        e.shiftKey ||
        !animated()
      )
        return;
      const id = route(e);
      if (!id) return;
      const href = e
        .composedPath()
        .find((node) => node instanceof HTMLAnchorElement).href;
      e.preventDefault();
      if (pending) return;
      const job = (pending = {});
      const go = () => {
        if (pending !== job || job.sent) return;
        job.sent = true;
        clearTimeout(job.timer);
        job.timer = setTimeout(clearDeparture, 5000);
        location.assign(href);
      };
      job.timer = setTimeout(go, 670);
      const photo = source(id);
      const launch = () => {
        if (pending !== job || job.sent) return;
        job.layer = stage(id, false);
        return job.layer
          .travel(true, id === site || studio ? target(id) : null)
          .then(go);
      };
      photo.decode().then(launch).catch(go);
    },
    true,
  );

  const path = location.pathname;
  const slug = studio
    ? path === "/"
      ? location.hash.slice(1)
      : path.match(/^\/work\/([a-z-]+)$/)?.[1]
    : site;
  if (
    !ids.includes(slug) ||
    (!studio &&
      path !== new URL(landing(site)).pathname &&
      path !== "/index.html")
  )
    return;
  const layer = stage(slug, true);
  const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
  let finished = false;
  const remove = layer.remove;
  function finish(status) {
    if (finished) return;
    finished = true;
    clearTimeout(timeout);
    document.documentElement.dataset.arrival = status;
    if (status !== "ready" || !animated()) return remove();
    const cleanup = setTimeout(remove, slug === "vellum" ? 1800 : 950);
    layer
      .travel(false, target(slug))
      .catch(() => {})
      .finally(() => {
        clearTimeout(cleanup);
        remove();
      });
  }
  const timeout = setTimeout(() => finish("timeout"), 4500);
  for (const event of [
    "pagehide",
    "keydown",
    "wheel",
    "touchstart",
    "pointerdown",
  ])
    addEventListener(
      event,
      () => {
        finish("interrupted");
        remove();
      },
      { once: true, passive: true },
    );
  async function ready() {
    await frame();
    const selector = studio
      ? path === "/"
        ? "#" + slug + " .art img"
        : "article .art img"
      : site === "vellum"
        ? ".mirror .shown"
        : site === "frequency"
          ? ".hero"
          : ".paper-theatre";
    while (!finished && !document.querySelector(selector)) await frame();
    if (finished) return;
    const images = studio
      ? [document.querySelector(selector)]
      : Array.from(document.images).filter((img) => {
          if (!img.offsetWidth || layer.sheet.contains(img)) return false;
          if (site === "vellum") return img.matches(".lens .shown");
          if (site === "little-rill")
            return (
              img.closest(".paper-theatre,.giraffe-scrollbar") &&
              img.closest(".hero,.giraffe-scrollbar")?.getBoundingClientRect()
                .top < innerHeight
            );
          return img.getBoundingClientRect().top < innerHeight;
        });
    const decode = async (img) => {
      try {
        await img.decode();
      } catch {
        if (img.src.endsWith("/6663446.webp"))
          await img.decode().catch(() => {});
      }
      return img.naturalWidth > 0;
    };
    const [states] = await Promise.all([
      Promise.all(images.map(decode)),
      document.fonts?.ready,
    ]);
    // Full-size bridge art can arrive later. Its preview is already present.
    // Let the destination finish its first layout before starting the clock.
    // Never extend the critical asset deadline for a busy renderer.
    let now = await frame();
    for (let i = 0; i < 5 && !finished; i++) {
      const next = await frame();
      if (next - now < 42) break;
      now = next;
    }
    finish(states.every(Boolean) ? "ready" : "fallback");
  }
  document.addEventListener(
    "DOMContentLoaded",
    () => ready().catch(() => finish("fallback")),
    { once: true },
  );
}
