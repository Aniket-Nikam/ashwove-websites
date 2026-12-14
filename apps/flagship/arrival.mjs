// Before blocking theme CSS. No storage, redirect or arbitrary URL inputs.
export function arrive(site) {
  const path = location.pathname;
  const studio = site === "studio";
  const slug = studio
    ? path === "/"
      ? location.hash.slice(1)
      : path.match(/^\/work\/([a-z-]+)$/)?.[1]
    : site;
  const designs = {
    frequency: [
      "F–01 FREQUENCY",
      "#191919",
      "#faf6ec",
      "/deck.svg",
    ],
    vellum: [
      "VELLUM",
      "#c6d6f0",
      "#151a2e",
      "/portrait.webp",
    ],
    "little-rill": [
      "Little Rill",
      "#f8f7f0",
      "#163f32",
      "/garden.webp",
    ],
  };
  if (
    !Object.hasOwn(designs, slug) ||
    (!studio &&
      path !== "/" &&
      path !== "/" + site + "/" &&
      path !== "/index.html")
  )
    return;
  const [label, bg, ink, src] = designs[slug];
  const reduced = matchMedia("(prefers-reduced-motion:reduce)");
  const sheet = document.createElement("div");
  sheet.setAttribute("aria-hidden", "true");
  sheet.id = "ashwove-arrival";
  sheet.style.cssText =
    "position:fixed;inset:0;z-index:2147483646;display:grid;place-content:center;justify-items:center;background:" +
    bg +
    ";color:" +
    ink +
    ";font:700 min(10vw,13vh) / 1 Arial,sans-serif;letter-spacing:-.078em;pointer-events:auto";
  sheet.textContent = label;
  if (slug === "vellum") {
    const lens = document.createElement("div");
    lens.style.cssText =
      "position:absolute;z-index:-1;left:50%;top:50%;height:min(68vh,103vw);aspect-ratio:4/5;transform:translate(-50%,-50%) rotate(12deg);border:2px solid white;border-radius:50%;box-shadow:0 14px 34px #13254029;background:linear-gradient(115deg,#eff6ff,#a8bedf 40%,#f5f9ff 48%,#91aacd 65%,#edf6ff)";
    sheet.prepend(lens);
    if (!reduced.matches && lens.animate)
      lens.animate(
        [{ scale: "0.96", filter: "brightness(1.12)" }, { scale: "1", filter: "brightness(1)" }],
        { duration: 460, easing: "ease-out" },
      );
  }
  document.documentElement.append(sheet);
  const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
  let finished = false;
  function finish(status) {
    if (finished) return;
    finished = true;
    clearTimeout(timeout);
    document.documentElement.dataset.arrival = status;
    const remove = () => sheet.remove();
    if (status !== "ready" || reduced.matches || !sheet.animate)
      return remove();
    remove();
    const art = studio
      ? document.querySelector(
          path === "/" ? "#" + slug + " .art" : "article .art",
        )
      : null;
    if (!art) return;
    if (slug === "vellum")
      art.animate(
        [{ filter: "brightness(1.14)" }, { filter: "brightness(1)" }],
        { duration: 480 },
      );
    if (slug === "frequency")
      art
        .querySelector("img")
        ?.animate(
          [
            { translate: "0 -9px" },
            { translate: "0 2px", offset: 0.72 },
            { translate: "0 0" },
          ],
          { duration: 380, easing: "ease-out" },
        );
    if (slug === "little-rill")
      art.animate([{ borderRadius: "48% 52% 4px 4px / 48% 70% 4px 4px" }, {}], {
        duration: 540,
        easing: "ease-out",
      });
  }
  const timeout = setTimeout(() => finish("timeout"), 4500);
  addEventListener("pagehide", () => finish("away"), { once: true });
  addEventListener("keydown", () => finish("keyboard"), { once: true });
  let original;
  if (studio) {
    original = new Image();
    original.fetchPriority = "high";
    if (slug === "vellum") {
      original.sizes = "(max-width: 740px) 100vw, 89vh";
      original.srcset = "/portrait.webp 920w, /portrait-large.webp 1920w";
    }
    original.src = src;
  }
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
      ? [original]
      : Array.from(document.images).filter((img) => {
          if (!img.offsetWidth) return false;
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
    await frame();
    finish(states.every(Boolean) ? "ready" : "fallback");
  }
  document.addEventListener(
    "DOMContentLoaded",
    () => ready().catch(() => finish("fallback")),
    { once: true },
  );
}
