export function Thread() {
  return (
    <svg
      aria-hidden="true"
      className="strand"
      viewBox="0 0 116 18"
      preserveAspectRatio="none"
    >
      <path pathLength="1" d="M2 13C30 13 36 2 58 10S76 0 58 7S78 16 114 5" />
    </svg>
  );
}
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
  const duration = revisit ? 380 : 760;
  const draw = el.querySelector("h2 .strand path");
  if (draw)
    running.push(
      draw.animate(
        [{ strokeDashoffset: revisit ? 0.48 : 1 }, { strokeDashoffset: 0 }],
        {
          duration,
          easing: "cubic-bezier(.25,.66,.28,1)",
        },
      ),
    );
  const loop = el.querySelector(".route path");
  if (loop)
    running.push(
      loop.animate(
        [
          { strokeWidth: 20 },
          { strokeWidth: 26, stroke: "#c4111b" },
          { strokeWidth: 20 },
        ],
        { duration: duration * 1.2, easing: "ease-in-out" },
      ),
    );
}
export function watchSections() {
  const root = document.documentElement;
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
    observer.disconnect();
    cancelAnimationFrame(frame);
    window.removeEventListener("scroll", update);
    window.removeEventListener("ashwove-route", update);
    window.removeEventListener("pageshow", update);
  };
}
