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
let recent = "",
  last = 0;
export function arrive(el: HTMLElement | null, near: boolean) {
  if (!el || !ids.includes(el.id)) return;
  running.forEach((a) => a.cancel());
  running = [];
  recent = el.id;
  last = performance.now();
  if (
    matchMedia("(prefers-reduced-motion:reduce)").matches ||
    document.documentElement.classList.contains("paused") ||
    !el.animate
  )
    return;
  const duration = near ? 430 : 790;
  const draw = el.querySelector("h2 .strand path");
  const row = el.querySelector(".lead,.statement,.heading p");
  if (draw)
    running.push(
      draw.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
        duration,
        easing: "cubic-bezier(.25,.66,.28,1)",
      }),
    );
  if (row && !near)
    running.push(
      row.animate(
        [
          { clipPath: "ellipse(22% 120% at 0 50%)" },
          { clipPath: "ellipse(145% 160% at 0 50%)" },
        ],
        { duration: duration * 0.75, easing: "ease-out" },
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
    const dock =
      scrollY > innerHeight * 0.6 && top !== undefined && Math.abs(top) < 18;
    root.toggleAttribute("data-dock", dock);

    if (id !== prev) {
      document.querySelectorAll("header nav a").forEach((a) => {
        if (id && a.getAttribute("href") === "/#" + id)
          a.setAttribute("aria-current", "location");
        else a.removeAttribute("aria-current");
      });
      if (
        id &&
        location.pathname === "/" &&
        (recent !== id || performance.now() - last > 900)
      )
        arrive(document.getElementById(id), false);
      prev = id;
    }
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
