import { useLayoutEffect, useRef } from "react";
import { projects, Cover } from "./projects";

// The physical offset of the first spread is also the animation clock.
export function Opening({ paused }: { paused: boolean }) {
  const stage = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = stage.current!;
    let frame = 0,
      previous = -1;
    function draw() {
      frame = 0;
      const y = el.getBoundingClientRect().top;
      const progress = paused
        ? y > 0
          ? 0
          : 1
        : Math.max(0, Math.min(1, 1 - y / Math.max(1, el.offsetTop)));
      if (progress === previous) return;
      previous = progress;
      el.style.setProperty(
        "--p",
        String(progress * progress * (3 - 2 * progress)),
      );
      el.toggleAttribute("data-open", progress > 0.86);
    }
    const request = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };
    const observer = new ResizeObserver(request);
    observer.observe(el);
    const events = ["resize", "scroll", "ashwove-route", "pageshow"];
    events.forEach((e) => window.addEventListener(e, request));
    draw();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      events.forEach((e) => window.removeEventListener(e, request));
    };
  }, [paused]);
  return (
    <>
      <section className="mast">
        <h1>Ashwove</h1>
        <div>
          Independent website <br />
          design &amp; development <br />
          studio in India.
        </div>
      </section>
      <section id="work" aria-label="Self-initiated portfolio concepts">
        <div className="spread" ref={stage}>
          <Cover project={projects[0]} />
          <div className="choices">
            {projects.map((p, i) => (
              <a key={p.slug} href={"/#" + p.slug}>
                {i > 0 && <img src={"/" + p.cover + ".webp"} alt="" />}
                <span>
                  {p.name} <b>↘</b>
                </span>
              </a>
            ))}
          </div>
        </div>
        {projects.slice(1).map((p) => (
          <Cover key={p.slug} project={p} />
        ))}
      </section>
    </>
  );
}
