import gsap from "gsap";
import { useLayoutEffect, useRef, useId, useSyncExternalStore } from "react";
import { Arrow } from "./controls";

export const shades = [
  ["Rouge Sienne", "#a01019", "A fired-clay red, warm at the edges."],
  ["Poppy Silk", "#dc3523", "A clear orange red inspired by silk ribbon."],
  ["Carmine", "#750524", "A cool red with a trace of black cherry."],
  ["Oxblood", "#450f19", "A deep brown red, the colour of worn leather."],
  ["Mulberry", "#632540", "A violet stain like crushed berries."],
  ["Porcelain", "#f2dccf", "A milky ivory with a peach undertone."],
  [
    "Rice Paper",
    "#e1c5b4",
    "A translucent-looking beige inspired by handmade paper.",
  ],
  ["Ballet", "#d99d98", "A muted rose drawn from satin slippers."],
  ["Clay", "#aa6554", "A dry, pink terracotta."],
  ["Truffle", "#72483d", "A soft cocoa brown with a copper undertone."],
  ["Lichen", "#8a905e", "A yellow green softened with grey."],
  ["Cypress", "#234338", "Dark evergreen, like needles after rain."],
  ["Ink", "#1e2a49", "A blue black inspired by fountain pen ink."],
  ["Pewter", "#807675", "A smoke grey with a warm cast."],
  ["Aubergine", "#321a33", "An almost black plum with a violet undertone."],
];
export const finishes = ["Gloss", "Satin", "Pearl"];
export const shapes = ["Almond", "Oval", "Square"];
const tips = [
  "M50 4 C70 4 95 62 95 108 C95 140 80 156 50 156 C20 156 5 140 5 108 C5 62 30 4 50 4Z",
  "M50 12 C93 12 95 45 95 108 C95 140 80 156 50 156 C20 156 5 140 5 108 C5 45 7 12 50 12Z",
  "M50 27 C100 27 95 18 95 111 C95 144 83 156 50 156 C17 156 5 144 5 111 C5 18 0 27 50 27Z",
];
export function numberParam(key: string, max: number, fallback = 0) {
  const raw = new URLSearchParams(location.search).get(key);
  if (raw === null || !/^\d+$/.test(raw)) return fallback;
  const n = Number(raw);
  return Number.isInteger(n) && n >= 0 && n < max ? n : fallback;
}
export function Tip({
  id,
  finish,
  shape,
}: {
  id: number;
  finish: number;
  shape: number;
}) {
  const uid = useId();
  return (
    <svg viewBox="0 0 100 164" aria-hidden="true">
      <defs>
        <clipPath id={uid}>
          <path d={tips[shape]} />
        </clipPath>
        <linearGradient id={uid + "edge"}>
          <stop stopOpacity=".64" />
          <stop offset=".09" stopOpacity=".16" />
          <stop offset=".31" stopOpacity="0" />
          <stop offset=".68" stopOpacity="0" />
          <stop offset=".91" stopOpacity=".26" />
          <stop offset="1" stopOpacity=".68" />
        </linearGradient>
        <radialGradient id={uid + "light"} cx="35%" cy="31%" r="72%">
          <stop stopColor="white" stopOpacity={finish === 1 ? 0.32 : 0.09} />
          <stop offset=".55" stopColor="white" stopOpacity="0" />
          <stop offset=".87" stopOpacity=".12" />
          <stop offset="1" stopOpacity=".53" />
        </radialGradient>
        <linearGradient id={uid + "pearl"} x2="1" y2=".35">
          {[0, 0.16, 0.38, 0.46, 0.65, 0.87, 1].map((n, i) => (
            <stop
              key={n}
              offset={n}
              stopColor={i === 4 ? "#fac0a2" : "#fff9df"}
              stopOpacity={[0, 0.15, 0.62, 0.29, 0.05, 0.33, 0][i]}
            />
          ))}
        </linearGradient>
      </defs>
      <g clipPath={"url(#" + uid + ")"}>
        <rect width="100" height="164" fill={shades[id][1]} />
        {["edge", "light", "pearl"].map((k) => (
          <rect
            key={k}
            opacity={k === "pearl" && finish !== 2 ? 0 : 1}
            width="100"
            height="164"
            fill={"url(#" + uid + k + ")"}
          />
        ))}
        <g fill="white" opacity={finish === 1 ? 0.09 : 0.84}>
          <path
            d="M17 104 Q12 51 36 29 Q23 51 23 98Z"
            transform={shape === 2 ? "translate(-4 10)" : undefined}
          />
          <path d="M77 53 Q98 128 69 138 Q93 116 77 53Z" opacity=".55" />
          <ellipse cx="21" cy="111" rx="2" ry="4" />
        </g>
      </g>
    </svg>
  );
}
export function Fan({
  value,
  finish,
  shape,
  choose,
}: {
  value: number;
  finish: number;
  shape: number;
  choose?: (id: number) => void;
}) {
  const gesture = useRef<{ x: number; drag: boolean } | null>(null);
  const start = Math.floor(value / 5) * 5;
  const fan = useRef<HTMLDivElement>(null);
  const previous = useRef(start);
  useLayoutEffect(() => {
    const el = fan.current!;
    const mm = gsap.matchMedia();
    const initial = previous.current === start;
    previous.current = start;
    mm.add("(prefers-reduced-motion:no-preference)", () => {
      const mobile = matchMedia("(max-width:700px)").matches;
      const folded = (i: number) => (2 - i) * (mobile ? 16 : 20) + "deg";
      const sticks = el.querySelectorAll(".pivot");
      const sequence = gsap.timeline();
      if (initial) sequence.set(sticks, { "--opening": folded });
      else
        sequence.to(sticks, {
          "--opening": folded,
          duration: 0.17,
          ease: "power2.in",
        });
      sequence.to(sticks, {
        "--opening": "0deg",
        duration: mobile ? 0.46 : 0.62,
        ease: "power3.out",
        stagger: { each: 0.042, from: "center" },
      });
      const interrupt = () => {
        sequence.progress(1);
      };
      el.addEventListener("pointerdown", interrupt);
      el.addEventListener("keydown", interrupt);
      return () => {
        el.removeEventListener("pointerdown", interrupt);
        el.removeEventListener("keydown", interrupt);
      };
    });
    return () => mm.revert();
  }, [start]);
  return (
    <div
      ref={fan}
      className="fan"
      aria-hidden={!choose}
      onPointerDown={(e) => {
        if (choose && e.isPrimary && e.button === 0)
          gesture.current = { x: e.clientX, drag: false };
      }}
      onPointerMove={(e) => {
        const g = gesture.current;
        if (!choose || !g || !e.isPrimary || !e.buttons) return;
        if (!g.drag && Math.abs(g.x - e.clientX) < 10) return;
        g.drag = true;
        e.currentTarget.classList.add("dragging");
        e.currentTarget.setPointerCapture(e.pointerId);
        const box = e.currentTarget.getBoundingClientRect();
        const angle = Math.atan2(
          e.clientX - box.left - box.width / 2,
          Math.max(1, box.top + box.height * 0.88 - e.clientY),
        );
        const next =
          start +
          Math.max(
            0,
            Math.min(4, Math.round((angle * 180) / Math.PI / 23) + 2),
          );
        if (next !== value) choose(next);
      }}
      onPointerUp={(e) => {
        gesture.current = null;
        e.currentTarget.classList.remove("dragging");
      }}
      onPointerCancel={(e) => {
        gesture.current = null;
        e.currentTarget.classList.remove("dragging");
      }}
      onPointerLeave={() => {
        if (!gesture.current?.drag) gesture.current = null;
      }}
    >
      {[0, 1, 2, 3, 4].map((j) => {
        const id = start + j,
          active = id === value;
        const content = (
          <>
            <Tip id={id} shape={shape} finish={finish} />
            <span>{shades[id][0]}</span>
          </>
        );
        return (
          <div
            className={"pivot " + (active ? "lift" : "")}
            key={j}
            style={{
              rotate:
                (j - 2) * 23 +
                (Math.abs(id - value) === 1 ? Math.sign(id - value) * 2 : 0) +
                "deg",
            }}
          >
            {choose ? (
              <button
                className="stick"
                aria-label={shades[id][0]}
                onKeyDown={(e) => {
                  const dir =
                    e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
                  if (dir) {
                    e.preventDefault();
                    const next = (j + dir + 5) % 5;
                    choose(start + next);
                    e.currentTarget
                      .closest(".fan")
                      ?.querySelectorAll("button")
                      [next].focus();
                  }
                }}
                aria-pressed={active}
                onClick={() => choose(id)}
              >
                {content}
              </button>
            ) : (
              <div className="stick">{content}</div>
            )}
          </div>
        );
      })}
      <i />
    </div>
  );
}
const subscribe = (fn: () => void) => {
  addEventListener("sample", fn);

  return () => {
    removeEventListener("sample", fn);
  };
};
export function useSample() {
  useSyncExternalStore(subscribe, () => location.search);
  const id = numberParam(
      "shade",
      shades.length,
      location.pathname === "/colour-atelier" ? 0 : -1,
    ),
    finish = numberParam("finish", 3),
    shape = numberParam("shape", 3);
  const link = (url: string, next = id) => {
    const target = new URL(url, location.origin);
    const params = target.searchParams;
    const service = new URLSearchParams(location.search).get("service");
    if (service !== null && /^\d+$/.test(service) && !params.has("service"))
      params.set("service", service);
    if (next >= 0) {
      params.set("shade", String(next));
      params.set("finish", String(finish));
      params.set("shape", String(shape));
    }
    return target.pathname + target.search + target.hash;
  };
  return { id, finish, shape, link };
}
export function Atelier({ returning }: { returning: boolean }) {
  const { id: stored, finish, shape, link } = useSample();
  const id = Math.max(0, stored);
  function select(next: number, f = finish, s = shape) {
    const q = new URLSearchParams(location.search);
    q.set("shade", String(next));
    q.set("finish", String(f));
    q.set("shape", String(s));
    history.replaceState(history.state, "", "?" + q);
    dispatchEvent(new Event("sample"));
  }
  return (
    <section className="atelier">
      <div className="samples">
        <h1>Colour Atelier</h1>
        <fieldset>
          <legend>Collection</legend>
          {["Reds", "Nudes", "Botanicals"].map((g, n) => (
            <button
              key={g}
              aria-pressed={Math.floor(id / 5) === n}
              onClick={() => select(n * 5 + (id % 5))}
            >
              {g}
            </button>
          ))}
        </fieldset>
        <Fan
          value={id}
          shape={shape}
          finish={finish}
          choose={(n) => select(n)}
        />
        <p>Pick a tip or drag across the fan.</p>
      </div>
      <div className="choices">
        <div aria-live="polite" className="caption">
          <h2 key={id}>{shades[id][0]}</h2>
          <p>{shades[id][2]}</p>
        </div>
        {[finishes, shapes].map((arr, j) => (
          <fieldset key={j}>
            <legend>{j ? "Shape" : "Finish"}</legend>
            {arr.map((v, n) => (
              <button
                key={v}
                aria-pressed={(j ? shape : finish) === n}
                onClick={() => (j ? select(id, finish, n) : select(id, n))}
              >
                <Tip id={id} shape={j ? n : 1} finish={j ? finish : n} />
                {v}
              </button>
            ))}
          </fieldset>
        ))}
        <a className="action" href={link("/appointments")}>
          {returning ? "Return to appointment" : "Plan my appointment"}{" "}
          <Arrow />
        </a>
        <a className="compare textlink" href={link("/treatments")}>
          Compare treatments <Arrow />
        </a>
        <small>
          Screen colours are approximate. Check the lacquer in person before
          choosing.
        </small>
      </div>
    </section>
  );
}
