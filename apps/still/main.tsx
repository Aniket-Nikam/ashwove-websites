import { flushSync } from "react-dom";
import React, { useLayoutEffect, useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import gsap from "gsap";
import "@fontsource-variable/manrope/index.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "./style.css";
import { Pavilion } from "./Pavilion";

const motion = matchMedia("(prefers-reduced-motion: reduce)");
function Arrow({ down = false }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.45"
      aria-hidden
    >
      <path d={down ? "M12 2v19M4 13l8 8 8-8" : "M4 20 19 5M5 5h14v14"} />
    </svg>
  );
}
function Header() {
  if (location.pathname === "/") return null;
  return (
    <header
      className={location.pathname === "/residence" ? "photoHead" : "printHead"}
    >
      <a href="/" className="sig" aria-label="STILL home">
        STILL
        <svg
          width="29"
          height="29"
          viewBox="0 0 32 32"
          stroke="currentColor"
          fill="none"
          aria-hidden
        >
          <path d="M1 30V9L13 3V30H1L31 14M19 30V7L30 2V30H19" />
        </svg>
      </a>
      <nav>
        {[
          ["/", "Pavilion"],
          ["/residence", "Canopy House"],
          ["/studio", "Studio"],
          ["/enquiry", "Enquiry ↗"],
        ].map(([path, title]) => (
          <a
            href={path}
            key={path}
            aria-current={location.pathname === path ? "page" : undefined}
          >
            {title}
          </a>
        ))}
      </nav>
    </header>
  );
}
function Dial({ day, toggle }: { day: boolean; toggle: () => void }) {
  return (
    <button
      className="dial"
      aria-label="Daylight"
      aria-pressed={day}
      onClick={toggle}
    >
      <svg viewBox="0 0 148 66" aria-hidden>
        {Array.from({ length: 41 }, (_, i) => (
          <path
            key={i}
            transform={"rotate(" + (i - 20) * 4 + " 74 74)"}
            d={"M74 3v" + (i % 5 ? 5 : 10)}
            stroke="currentColor"
            opacity={i % 5 ? 0.6 : 1}
          />
        ))}
        <g
          className="orb"
          style={{ transform: "rotate(" + (day ? -55 : 55) + "deg)" }}
        >
          <circle cx="74" cy="7" r="6" fill="currentColor" />
        </g>
        <path
          stroke="currentColor"
          fill="none"
          d="M3 64h142M60 64a14 14 0 0 1 28 0M74 39v6M56 46l5 5M92 46l-5 5"
        />
      </svg>
      <span>
        <b>Day</b>
        <b>Dusk</b>
      </span>
    </button>
  );
}
const materials = [
  [
    "Timber",
    "Vertical boards run from the garden wall into the recess beside the kitchen. The grain catches the last light at the edge of the room.",
    "M495 374L532 369V460L495 456Z",
    513,
    410,
  ],
  [
    "Glass",
    "Sliding panels stack to one side. With the corner open, the dining table belongs as much to the garden as it does to the kitchen.",
    "M539 368L658 353V474L539 461Z",
    597,
    412,
  ],
  [
    "Steel",
    "A slender post takes the corner of the canopy. Its dark finish lets the garden read as a single view from the table.",
    "M733 309L744 307V484L733 483Z",
    738,
    399,
  ],
] as const;
function Drawing() {
  return (
    <svg
      className="drawing"
      viewBox="0 0 960 640"
      fill="none"
      stroke="currentColor"
      aria-hidden
    >
      {[
        "M25 492L355 476V351L440 360 743 306 794 330V521L742 543 451 469 415 473",
        "M25 492V329L193 348V316L273 327V348L287 342V153L398 194M451 217L589 269V304M287 153L223 236 169 225V335",
        "M440 360V342L742 269 794 301 855 332V490L794 521M742 269V543M534 345V464M451 361V469M451 461L742 484 794 472M794 301V330",
        "M109 481V378L166 381V481ZM214 384L342 392V429L214 426ZM313 187L383 210 366 247 383 321 313 317ZM445 234L562 272V311L445 338ZM494 372L736 341M494 372V458M659 350V476",
        "M370 484Q382 407 380 352L385 308 365 253 394 202 413 110 397 48M414 483Q402 404 417 322L447 218Q488 144 572 136L642 74M415 228L438 173 438 97 425 30",
      ].map((d) => (
        <path key={d} pathLength="1" d={d} />
      ))}
      {Array.from({ length: 14 }, (_, i) => (
        <path
          key={i}
          pathLength="1"
          d={`M${448 + i * 9} ${234 + i * 3}V${338 - i * 2}`}
        />
      ))}
    </svg>
  );
}
const unit = () =>
  document.querySelector(".stage")?.clientHeight || innerHeight;
function Journey({ start }: { start: number }) {
  const [day, setDay] = useState(false);
  const [ready, setReady] = useState(false);
  const [missing, setMissing] = useState(false);
  const [failed, setFailed] = useState(false);
  const [material, choose] = useState(1);
  const wrap = useRef<HTMLDivElement>(null);
  const [label, description, path, x, y] = materials[material];
  useLayoutEffect(() => {
    const root = wrap.current!;
    const small = matchMedia("(max-width:760px)");
    let cleanup = () => {};
    function init(first = false) {
      cleanup();
      const mm = small.matches;
      const reduced = motion.matches;
      const ctx = gsap.context(() => {
        if (first && !reduced && !start)
          gsap
            .timeline()
            .from(".camera", {
              scale: 1.085,
              duration: 1.9,
              ease: "power3.out",
            })
            .from(
              "h1 span",
              { yPercent: 110, stagger: 0.12, duration: 1, ease: "power4.out" },
              0.08,
            )
            .from(".scroll", { y: 18, opacity: 0, duration: 0.7 }, 0.66);
        // Each time unit is one native viewport. All poses are absolute and reversible.
        const tl = gsap
          .timeline({ paused: true, defaults: { ease: "none" } })
          .to(".hero", { yPercent: 35, autoAlpha: 0, duration: 0.38 }, 0)
          .to(
            ".photo",
            {
              scale: mm ? 1.12 : 1.22,
              xPercent: mm ? -1 : -2,
              duration: 1.46,
              ease: "power1.inOut",
            },
            0,
          )
          .fromTo(
            ".sun",
            { clipPath: "polygon(-25% 0,-24% 0,-45% 100%,-46% 100%)" },
            {
              clipPath: "polygon(-25% 0,149% 0,128% 100%,-46% 100%)",
              duration: 1.05,
            },
            0.16,
          )
          .fromTo(
            ".intro",
            { y: 36, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 0.42 },
            0.55,
          )
          .fromTo(
            ".drawing",
            { autoAlpha: 0 },
            { autoAlpha: 1, duration: 0.23 },
            0.76,
          )
          .fromTo(
            ".drawing path",
            { strokeDasharray: 1, strokeDashoffset: 1 },
            { strokeDashoffset: 0, duration: 1.12 },
            0.78,
          )
          .to(".intro,.drawing", { autoAlpha: 0, duration: 0.32 }, 1.76)
          .to(
            ".photo",
            {
              scale: mm ? 1.44 : 1.78,
              xPercent: mm ? -12 : -14,
              yPercent: mm ? -21 : -20,
              duration: 1.16,
              ease: "power1.inOut",
            },
            1.78,
          )
          .fromTo(
            ".threshold",
            { y: 36, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 0.35 },
            2.14,
          )
          .to(
            ".sun",
            {
              clipPath: "polygon(149% 0,150% 0,129% 100%,128% 100%)",
              duration: 1.08,
            },
            2.25,
          )
          .to(".threshold", { autoAlpha: 0, duration: 0.3 }, 3.26)
          .to(
            ".photo",
            {
              scale: mm ? 1.56 : 2.2,
              xPercent: mm ? -18 : -21,
              yPercent: mm ? -30 : -40,
              duration: 1,
              ease: "power1.inOut",
            },
            3.22,
          )
          .fromTo(
            ".details",
            { autoAlpha: 0, y: 20 },
            { autoAlpha: 1, y: 0, duration: 0.42 },
            3.67,
          )
          .fromTo(
            ".marker",
            { autoAlpha: 0 },
            { autoAlpha: 1, duration: 0.3 },
            3.92,
          )
          .to(".marker,.details", { autoAlpha: 0, duration: 0.34 }, 4.62)
          .to(
            ".photo",
            {
              scale: 1,
              xPercent: 0,
              yPercent: 0,
              duration: 1.21,
              ease: "power2.inOut",
            },
            4.66,
          )
          .fromTo(
            ".end",
            { autoAlpha: 0 },
            { autoAlpha: 1, duration: 0.55 },
            5.29,
          )
          .fromTo(".end>div", { y: 45 }, { y: 0, duration: 0.55 }, 5.29);
        const update = () => {
          const t = Math.min(5.9, Math.max(0, scrollY / unit()));
          tl.time(
            reduced
              ? t < 0.55
                ? 0
                : t < 2
                  ? 1.48
                  : t < 3.55
                    ? 3.22
                    : t < 5.15
                      ? 4.22
                      : 5.9
              : t,
          );
          root.style.setProperty(
            "--amount",
            String(Math.max(0, Math.min(1, (t - 3.6) * 2, (5.1 - t) * 2.5))),
          );
          if (t >= 1.25) setDay(false);
        };
        update();
        window.addEventListener("scroll", update);
        window.addEventListener("resize", update);
        return () => {
          window.removeEventListener("scroll", update);
          window.removeEventListener("resize", update);
        };
      }, root);
      cleanup = () => ctx.revert();
    }
    scrollTo(0, start * unit());
    init(true);
    const rebuild = () => init();
    small.addEventListener("change", rebuild);
    motion.addEventListener("change", rebuild);
    return () => {
      cleanup();
      small.removeEventListener("change", rebuild);
      motion.removeEventListener("change", rebuild);
    };
  }, []);
  return (
    <main ref={wrap}>
      <div className="journey">
        <div
          className={
            "stage " + (failed ? "fallback " : "") + (missing ? "missing" : "")
          }
        >
          {failed && missing && (
            <div role="status" className="unavailable">
              Photography unavailable · Canopy House
            </div>
          )}
          <div className="camera">
            <div className="frame">
              <div className="photo">
                <div
                  className="focus"
                  style={
                    {
                      "--pan": (597 - x) * 0.10417 + "%",
                    } as React.CSSProperties
                  }
                >
                  <img
                    src="/dusk.webp"
                    fetchPriority="high"
                    alt="A gum tree framed by two wings of a timber and glass house at dusk"
                    onError={(e) => {
                      e.currentTarget.hidden = true;
                      setFailed(true);
                    }}
                  />
                  <div
                    className="sun"
                    style={{ visibility: ready ? "visible" : "hidden" }}
                  >
                    <img
                      src="/day.webp"
                      alt=""
                      onLoad={(e) =>
                        e.currentTarget
                          .decode()
                          .then(() => setReady(true))
                          .catch(() => setMissing(true))
                      }
                      onError={(e) => {
                        e.currentTarget.hidden = true;
                        setMissing(true);
                        setReady(false);
                      }}
                    />
                  </div>
                  {ready && (
                    <div className={"manual " + (day ? "lit" : "")}>
                      <img src="/day.webp" alt="" />
                    </div>
                  )}
                  <Drawing />
                  <svg className="marker" viewBox="0 0 960 640" aria-hidden>
                    <path key={label} d={path} pathLength="1" />
                    <circle cx={x} cy={y} r="3" fill="white" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
          <div className="hero">
            <h1>
              <div>
                <span>An Architecture</span>
              </div>
              <div>
                <span>
                  <em>of Light</em>
                </span>
              </div>
            </h1>
            <a className="scroll" href="/residence">
              <Arrow down />
              Scroll to explore
            </a>
            {ready && !failed && <Dial day={day} toggle={() => setDay(!day)} />}
          </div>
          <section className="scene intro">
            <h2>Canopy House</h2>
            <p>
              Two wings turn around a mature gum tree. Its canopy shades the
              upper rooms and casts a moving pattern across the boards below.
            </p>
            <a href="#threshold" className="next">
              At the threshold <Arrow down />
            </a>
          </section>
          <section className="scene threshold">
            <h2>The outdoor room</h2>
            <p>
              The roof reaches beyond the glass. By day it shields the table
              from direct sun. At dusk, light from the kitchen fills the space
              beneath it.
            </p>
            <a className="next" href="#materials">
              Explore materials <Arrow down />
            </a>
          </section>
          <section className="scene details">
            <h2>At the table</h2>
            <div className="choices">
              {materials.map(([name], i) => (
                <button
                  key={name}
                  aria-pressed={i === material}
                  onClick={() => choose(i)}
                >
                  {name}
                </button>
              ))}
            </div>
            <p aria-live="polite">{description}</p>
            <a href="#close" className="next">
              The whole house <Arrow down />
            </a>
          </section>
          <section className="end">
            <div>
              <h2>
                From a room
                <br />
                to a home.
              </h2>
              <p>What would you want to see from your table?</p>
              <a className="link" href="/enquiry">
                Start a project <Arrow />
              </a>
            </div>
            <a className="back" href="/">
              Pavilion ↗
            </a>
            <small>Ashwove Studio · Portfolio concept</small>
          </section>
        </div>
      </div>
    </main>
  );
}
function Studio() {
  const services = [
    [
      "Residential architecture",
      "We walk the site at different hours and map the views, wind and shade. From the first plan to construction drawings, we keep those observations close.",
    ],
    [
      "Interiors & joinery",
      "We work from the scale of a room down to the depth of a window seat, drawing custom storage and testing finishes together in natural light.",
    ],
    [
      "Renovation",
      "We start with what you want to keep. A new opening, a quieter entrance or a sheltered edge can change the way existing rooms work.",
    ],
  ];
  const [index, select] = useState(0);
  return (
    <>
      <h1>The studio</h1>
      <p>
        We design homes around daily rituals. Where you take your coffee, how
        the afternoon sun falls, who stays for dinner. These are the beginnings
        of a plan.
      </p>
      <div className="services">
        {services.map(([s, d], i) => (
          <div key={s}>
            <button
              aria-expanded={i === index}
              aria-controls={"s" + i}
              onClick={() => select(i === index ? -1 : i)}
            >
              {s}
              <span>{i === index ? "−" : "+"}</span>
            </button>
            <div id={"s" + i} aria-hidden={i !== index}>
              <p>{d}</p>
            </div>
          </div>
        ))}
      </div>
      <a href="/enquiry" className="link">
        Discuss a project <Arrow />
      </a>
    </>
  );
}
function Enquiry() {
  const [type, set] = useState("New home");
  const [summary, review] = useState<string[]>();
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (summary) box.current?.focus();
  }, [summary]);
  return (
    <>
      <h1>Project enquiry</h1>
      <p>
        Try the brief with sample details. This demonstration stays in your
        browser. Nothing is sent or saved.
      </p>
      {summary ? (
        <div ref={box} tabIndex={-1} role="status" className="summary">
          <h2>Brief preview</h2>
          <p>
            {summary[0]}
            <br />
            {summary[1]}
          </p>
          <strong>{type}</strong>
          <p>{summary[2]}</p>
          <button
            className="link"
            onClick={() => {
              review(undefined);
              requestAnimationFrame(() =>
                document.querySelector("input")?.focus(),
              );
            }}
          >
            Edit brief <Arrow />
          </button>
        </div>
      ) : null}
      <form
        hidden={!!summary}
        onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const data = new FormData(form);
          const fields = ["name", "email", "about"];
          for (const k of fields) {
            const input = form.elements.namedItem(k) as HTMLInputElement;
            if (!input.value.trim()) {
              input.setCustomValidity("Please add a few words.");
              input.reportValidity();
              return;
            }
          }
          review(fields.map((k) => String(data.get(k)).trim()));
        }}
        onInput={(e) => (e.target as HTMLInputElement).setCustomValidity("")}
        autoComplete="off"
      >
        <fieldset>
          <legend>Project type</legend>
          <div className="choices">
            {["New home", "Renovation", "Interiors"].map((v) => (
              <button
                type="button"
                key={v}
                aria-pressed={v === type}
                onClick={() => set(v)}
              >
                {v}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="pair">
          <label>
            Name
            <input name="name" required maxLength={80} />
          </label>
          <label>
            Email
            <input name="email" type="email" required maxLength={120} />
          </label>
        </div>
        <label>
          What would you like to change?
          <textarea
            name="about"
            maxLength={800}
            rows={3}
            required
            placeholder="Tell us about the site and the way you live."
          />
        </label>
        <button className="link">
          Preview brief <Arrow />
        </button>
      </form>
    </>
  );
}
function Page({ studio }: { studio: boolean }) {
  return (
    <main className={"page " + (studio ? "studio" : "enquire")}>
      <div className="plate" aria-hidden="true">
        <div className="solar" />
        <img
          className="proofInk"
          src={studio ? "/studies/line0.webp" : "/studies/line383.webp"}
        />
        <div className="fragment" />
      </div>
      <article>
        {studio ? <Studio /> : <Enquiry />}
        <small>
          STILL is a fictional practice. An Ashwove Studio portfolio concept.
        </small>
      </article>
    </main>
  );
}
const positions: Record<string, number> = {
  "/": 0,
  "/residence": 1.44,
  "/residence#threshold": 2.96,
  "/residence#materials": 4.29,
  "/residence#close": 5.9,
};
history.scrollRestoration = "manual";
function App() {
  const [route, setRoute] = useState({
    path: location.pathname,
    start: positions[location.pathname + location.hash] || 0,
  });
  const navigation = useRef(0);
  const page = ["/studio", "/enquiry"].includes(route.path);
  useLayoutEffect(() => {
    const jump = (target: string, back = false) => {
      const id = ++navigation.current;
      const path = target.split("#")[0];
      const dest =
        back && typeof history.state?.at === "number"
          ? history.state.at
          : (positions[target] ?? 0);
      const same = path === route.path && !page;
      const move = () => {
        if (id !== navigation.current) return;
        if (!back) {
          if (!page) history.replaceState({ at: scrollY / unit() }, "");
          history.pushState(null, "", target);
        }
        setRoute({ path, start: dest });
        if (same)
          window.scrollTo({
            top: unit() * dest,
            behavior: back || motion.matches ? "instant" : "smooth",
          });
        else if (!(path in positions))
          window.scrollTo({ top: 0, behavior: "instant" });
      };
      if (!same && !motion.matches && document.startViewTransition)
        document
          .startViewTransition(() => flushSync(move))
          .ready.catch(() => {
            /* Superseded navigation */
          });
      else move();
    };
    const click = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest("a");
      if (
        e.defaultPrevented ||
        !a ||
        a.origin !== location.origin ||
        a.target ||
        e.button ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      )
        return;
      e.preventDefault();
      jump(a.hash ? "/residence" + a.hash : a.pathname);
    };
    const pop = () => jump(location.pathname + location.hash, true);
    window.addEventListener("popstate", pop);
    document.addEventListener("click", click);
    document.title =
      ({
        "/studio": "Studio",
        "/enquiry": "Project enquiry",
        "/residence": "Canopy House",
        "/": "Between the Lines",
      }[route.path] || "Architecture & Spatial Design") + " — STILL";
    document.querySelector("main")?.setAttribute("tabindex", "-1");
    if (navigation.current)
      document.querySelector("main")?.focus({ preventScroll: true });
    return () => {
      window.removeEventListener("popstate", pop);
      document.removeEventListener("click", click);
    };
  }, [route]);
  return (
    <>
      <Header />
      {route.path === "/" ? (
        <Pavilion start={route.start} />
      ) : page ? (
        <Page studio={route.path === "/studio"} />
      ) : (
        <Journey start={route.start} />
      )}
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
