const ids = ["work", "services", "studio"];
let running: Animation[] = [];
const seen = new Set<string>();
let requested = "";
export function arrive(el: HTMLElement | null, near: boolean) {
  running.forEach((a) => a.cancel());
  running = [];
  requested = el?.id || "";
  if (!el || !ids.includes(el.id)) return;
  const revisit = near || seen.has(el.id);
  seen.add(el.id);
  if (
    matchMedia("(prefers-reduced-motion:reduce)").matches ||
    document.documentElement.classList.contains("paused") ||
    !el.animate
  )
    return;
  const targets = el.querySelectorAll("h2, .heading p, .lead, .statement");
  targets.forEach((node, i) => {
    const distance = (revisit ? 10 : 22) * (i ? 1.45 : 1);
    running.push(
      node.animate(
        [
          { translate: "0 " + distance + "px", opacity: i ? 0.58 : 0.76 },
          { translate: "0 0", opacity: 1 },
        ],
        {
          duration: (revisit ? 360 : 510) + i * 90,
          easing: "cubic-bezier(.22,.62,.22,1)",
        },
      ),
    );
  });
}

// One folded tip travels beside the current choice. Focus has priority over hover.
function follow(nav: HTMLElement) {
  const controller = new AbortController();
  const links = Array.from(
    nav.querySelectorAll<HTMLAnchorElement>('a[href^="/#"]'),
  );
  const align = () => {
    const link =
      links.find((a) => a.matches(":focus-visible")) ??
      links.find((a) => a.matches(":hover")) ??
      links.find((a) => a.hasAttribute("aria-current"));
    nav.toggleAttribute("data-tip", !!link);
    if (!link) return;
    nav.style.setProperty("--tip-x", link.offsetLeft - 13 + "px");
    nav.style.setProperty(
      "--tip-y",
      link.offsetTop + link.offsetHeight / 2 - 6 + "px",
    );
  };
  for (const type of ["pointerover", "pointerout", "focusin", "focusout"])
    nav.addEventListener(type, () => requestAnimationFrame(align), {
      signal: controller.signal,
    });
  const resize = new ResizeObserver(align);
  resize.observe(nav);
  links.forEach((link) => resize.observe(link));
  return {
    align,
    stop() {
      resize.disconnect();
      controller.abort();
    },
  };
}
export function watchSections() {
  const root = document.documentElement;
  const menus = Array.from(
    document.querySelectorAll<HTMLElement>("header nav"),
    follow,
  );
  let frame = 0,
    prev = "";
  let lastY = scrollY,
    reveal = false;
  function sync() {
    frame = 0;
    const id = location.pathname.startsWith("/work/")
      ? "work"
      : ids
          .filter((id) => {
            const node = document.getElementById(id);
            return (
              node &&
              node.offsetHeight &&
              node.getBoundingClientRect().top <= innerHeight * 0.32
            );
          })
          .pop() || "";
    const top = id
      ? document.getElementById(id)?.getBoundingClientRect().top
      : undefined;
    const delta = scrollY - lastY;
    if (Math.abs(delta) > 12) {
      reveal = delta < 0;
      lastY = scrollY;
    }
    const dock =
      scrollY > innerHeight * 0.65 &&
      top !== undefined &&
      (reveal ||
        Math.abs(top) < 64 ||
        (root.hasAttribute("data-dock") && Math.abs(top) < 90));
    root.toggleAttribute("data-dock", dock);

    if (id !== prev) {
      document.querySelectorAll("header nav a").forEach((a) => {
        if (id && a.getAttribute("href") === "/#" + id)
          a.setAttribute("aria-current", "location");
        else a.removeAttribute("aria-current");
      });
      if (id && location.pathname === "/" && requested !== id)
        arrive(document.getElementById(id), false);
      prev = id;
    }
    menus.forEach((menu) => menu.align());
    requested = "";
  }
  const update = () => {
    if (!frame) frame = requestAnimationFrame(sync);
  };
  sync();
  const observer = new ResizeObserver(update);
  observer.observe(document.body);
  window.addEventListener("scroll", update);
  window.addEventListener("ashwove-route", update);
  window.addEventListener("pageshow", update);
  return () => {
    menus.forEach((menu) => menu.stop());
    observer.disconnect();
    cancelAnimationFrame(frame);
    window.removeEventListener("scroll", update);
    window.removeEventListener("ashwove-route", update);
    window.removeEventListener("pageshow", update);
  };
}
