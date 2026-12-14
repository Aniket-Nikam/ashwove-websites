import React, { useState, useLayoutEffect, useRef } from "react";
import { project } from "./film/projector";
import { MaterialCamera } from "./MaterialCamera";
import { Trace } from "./Plan";
import "./pavilion.css";
const film = new URL("./film/public/court.mp4", import.meta.url).href;
const startImage = new URL("./film/public/pool.webp", import.meta.url).href;
const frames = [0, 30, 87, 164, 265, 383];
const points = [0, 0.235, 0.375, 0.536, 0.704, 0.99];
const stations = [
  "Drawing",
  "Water",
  "Shelter",
  "Glass",
  "Interior",
  "Materials",
];
const image = (n: number) => (n ? "/studies/" + n + ".webp" : startImage);
const samples = [
  ["Stone", "Across the joint, the veins fold back on themselves."],
  ["Leather", "Light catches the raised edges of each tuft."],
  ["Floor", "The chair meets the stone on a thin curve of steel."],
] as const;
const cut = (n: number, a: number, b: number) => {
  const u = Math.min(1, Math.max(0, (n - a) / (b - a)));
  return u * u * (3 - 2 * u);
};
function travel(x: number, input: number[], output: number[]) {
  let i = 0;
  while (i < input.length - 2 && x > input[i + 1]) i++;
  return (
    output[i] +
    ((x - input[i]) / (input[i + 1] - input[i])) * (output[i + 1] - output[i])
  );
}

function Arrow({ up = false }: { up?: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 26 40"
      width="24"
      height="38"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      style={{ rotate: up ? "180deg" : "0deg" }}
    >
      <path d="M13 0V38M1 25L13 38 25 25" />
    </svg>
  );
}
function Register() {
  return (
    <svg
      className="register"
      viewBox="0 0 1344 756"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      aria-hidden
    >
      <g stroke="currentColor" strokeWidth=".78">
        {[
          "M0 212L1344 136",
          "M796 0V756",
          "M532 0V516",
          "M0 496L1344 541",
          "M1115 0V756",
          "M705 0L1344 651",
          "M0 265L1344 206",
          "M113 0V542",
        ].map((d) => (
          <path key={d} d={d} pathLength="1" />
        ))}
      </g>
      <g stroke="currentColor" strokeWidth="1.5">
        {[
          [796, 167],
          [532, 182],
          [532, 514],
          [1115, 533],
          [113, 206],
        ].map(([x, y]) => (
          <path
            key={x + "," + y}
            transform={"translate(" + x + " " + y + ")"}
            d="M-9 0H9M0 -9V9"
          />
        ))}
      </g>
    </svg>
  );
}
function Colophon() {
  return (
    <section id="afterword" tabIndex={-1}>
      <div className="folioEnd">
        <h2>
          Barcelona
          <br />
          Pavilion
        </h2>
        <p>
          Ludwig Mies van der Rohe and Lilly Reich designed the German Pavilion
          for Barcelona’s 1929 International Exposition.
        </p>
        <p>
          STILL is a fictional practice. For this film study, Ashwove Studio
          placed the pavilion in a forest, rearranged its chairs and rebuilt the
          finishes and light.
        </p>
        <small>
          <a href="https://pbrt.org/scenes-v3">Model by Hamza Cheggour</a> ·{" "}
          <a href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a>
          <br />
          <a href="https://polyhaven.com/a/forest_slope">
            Forest by Andreas Mischok
          </a>{" "}
          · CC0
        </small>
      </div>
      <div className="turnPage">
        <a href="/residence">
          Canopy House <b>↗</b>
        </a>
        <a href="/studio">
          The studio <b>↗</b>
        </a>
        <a href="/enquiry">
          Project enquiry <b>↗</b>
        </a>
      </div>
    </section>
  );
}
export function Pavilion({ start }: { start: number }) {
  const view = useRef<HTMLCanvasElement>(null),
    stage = useRef<HTMLElement>(null);
  const [frame, setFrame] = useState(0),
    [ratio, position] = useState(0);
  const [sample, choose] = useState(-1),
    [menu, toggle] = useState(false);
  const menuKey = useRef<HTMLButtonElement>(null);
  const [failed, fail] = useState(false);
  const [pending, wait] = useState(false);
  const [reduced, reduce] = useState(
    matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [introduced, markIntro] = useState(false);
  const [visible, reveal] = useState(false);
  const still = reduced || failed;
  useLayoutEffect(() => {
    if (frame < 60) return;
    const sheet = new Image();
    sheet.src = "/studies/line164.webp";
    if (frame >= 210) {
      samples.forEach((_, i) => {
        const crop = new Image();
        crop.src = "/studies/m" + i + ".webp";
      });
    }
  }, [frame < 60, frame < 210]);
  const size = () => stage.current!.offsetHeight;
  const distance = () => stage.current!.parentElement!.offsetHeight - size();
  const go = (t: number) => {
    if (menu) menuKey.current?.focus({ preventScroll: true });
    toggle(false);
    choose(-1);
    window.scrollTo({
      top: t * distance(),
      behavior: still ? "instant" : "smooth",
    });
  };
  function skip() {
    toggle(false);
    choose(-1);
    document.getElementById("afterword")?.focus({ preventScroll: true });
    scrollTo(0, document.body.scrollHeight);
  }
  useLayoutEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => reduce(media.matches);
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        toggle(false);
        choose(-1);
        menuKey.current?.focus({ preventScroll: true });
      }
    };
    media.addEventListener("change", update);
    window.addEventListener("keydown", esc);
    scrollTo(0, start * size());
    return () => {
      media.removeEventListener("change", update);
      window.removeEventListener("keydown", esc);
    };
  }, []);
  useLayoutEffect(() => {
    let pos = 0,
      goal = 0,
      raf = 0,
      last = 0,
      requested = -1,
      shown = -1,
      timer = 0,
      returningSince = 0;
    const player = still
      ? null
      : project(
          view.current!,
          (n) => {
            shown = n;
            setFrame(n);
            reveal(true);
            wait(false);
            clearTimeout(timer);
          },
          () => fail(true),
          film,
        );
    function seek(n: number) {
      if (n === requested) return;
      if (n === shown) {
        clearTimeout(timer);
        wait(false);
      } else if (requested === shown) {
        clearTimeout(timer);
        timer = window.setTimeout(() => {
          if (requested !== shown) wait(true);
        }, 680);
      }
      requested = n;
      player?.request(n);
    }
    function ease(now: number) {
      raf = 0;
      // A scroll event can run after the current frame timestamp was sampled.
      const dt = Math.max(0, Math.min(48, now - last));
      last = now;
      // Retrace the material camera before leaving the shared final pose.
      // The page keeps scrolling even if a detail range is slow to load.
      if (
        shown === 383 &&
        goal < 382.5 &&
        Number(
          stage.current
            ?.querySelector(".detailView")
            ?.getAttribute("data-detail"),
        ) > 0
      ) {
        if (!returningSince) returningSince = now;
        if (now - returningSince < 1150) {
          raf = requestAnimationFrame(ease);
          return;
        }
      } else returningSince = 0;
      pos += (goal - pos) * (1 - Math.exp(-dt / 74));
      if (Math.abs(pos - goal) < 0.4) pos = goal;
      seek(Math.round(pos));
      if (pos !== goal) raf = requestAnimationFrame(ease);
    }
    function update() {
      const ratio = Math.max(0, Math.min(1, scrollY / distance()));
      position(ratio);
      if (ratio > 0.005) markIntro(true);
      const t = Math.max(0.141, Math.min(0.93, ratio));
      goal = travel(
        t,
        [0.141, 0.235, 0.375, 0.51, 0.562, 0.704, 0.93],
        [0, 30, 87, 164, 164, 265, 383],
      );
      if (goal < 382.5) choose(-1);
      if (still) {
        wait(false);
        reveal(false);
        setFrame(
          frames[
            points.reduce(
              (best, v, i) =>
                Math.abs(v - ratio) < Math.abs(points[best] - ratio) ? i : best,
              0,
            )
          ],
        );
      } else if (requested < 0) {
        pos = goal;
        seek(Math.round(pos));
      } else if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(ease);
      }
    }
    update();
    window.addEventListener("scroll", update);
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      player?.close();
    };
  }, [still]);

  const chapter =
    still && frames.includes(frame)
      ? frames.indexOf(frame)
      : [14, 57, 128, 221, 314].filter((x) => frame >= x).length;
  const opening = frame === 0 ? (still ? 1 : 1 - cut(ratio, 0, 0.14)) : 0;
  const study = sample !== -1 && frame === 383;
  const alignment = still
    ? 1
    : cut(ratio, 0.51, 0.531) * (1 - cut(ratio, 0.541, 0.562));
  const front = frame === 0 && opening > 0;
  const last = frame === 383;
  const mid = frame === 164;
  const light = front && opening > 0.29;
  const windowAt = (a: number, b: number, c: number, d: number) =>
    cut(frame, a, b) * (1 - cut(frame, c, d));
  const line = still
    ? 1
    : Math.max(
        windowAt(14, 25, 40, 51),
        windowAt(65, 83, 92, 102),
        windowAt(129, 148, 176, 188),
        windowAt(248, 262, 275, 288),
        cut(frame, 332, 377),
      );
  const notes = [
    "",
    "The terrace finds a second edge in the water.",
    "Shade begins before the door.",
    "Two sheets of glass. One passage.",
    "The wall ends. The room opens.",
    "",
  ];
  function fold() {
    choose(-1);
  }
  function select(i: number) {
    if (i === sample) {
      fold();
      return;
    }
    choose(i);
  }
  const [material, caption] = samples[Math.max(0, sample)];
  return (
    <main className="pavilion">
      <svg width="0" height="0" aria-hidden style={{ position: "absolute" }}>
        <defs>
          <filter id="copper" colorInterpolationFilters="sRGB">
            <feColorMatrix
              type="matrix"
              values="-.16 -.16 0 0 1  -.38 -.38 0 0 .94  -.33 -.33 0 0 .74  0 0 0 1 0"
            />
          </filter>
        </defs>
      </svg>
      <div className="walk">
        <section
          className={
            "stage visit " +
            (light ? "daylight " : "") +
            (study ? "inspecting " : "") +
            "station" +
            chapter
          }
          ref={stage}
          aria-label="Between the Lines, a film study of the Barcelona Pavilion"
        >
          <div className="space">
            <div
              className="model"
              style={
                {
                  "--turn": cut(frame, 218, 266),
                } as React.CSSProperties
              }
            >
              <img
                className="still"
                src={image(still ? chapter : 0)}
                alt="Barcelona Pavilion in an imagined forest setting"
              />
              <canvas
                ref={view}
                data-frame={frame}
                width={1344}
                height={756}
                style={{ visibility: visible && !still ? "visible" : "hidden" }}
              />
              {chapter > 0 && line > 0 && (
                <div className="etch" style={{ opacity: study ? 0 : line }}>
                  <Trace frame={frame} chapter={chapter} />
                </div>
              )}
              {front && (
                <div
                  className={introduced ? "sheet returning" : "sheet"}
                  style={{ "--aperture": opening } as React.CSSProperties}
                >
                  <img
                    className="ink"
                    fetchPriority="high"
                    src="/studies/line0.webp"
                    alt=""
                  />
                  <Register />
                </div>
              )}
              {mid && (
                <div
                  className="doorprint"
                  style={{
                    clipPath: `polygon(49% 0,${49 + 18 * alignment}% 0,${49 + 26 * alignment}% 100%,49% 100%)`,
                  }}
                >
                  <img className="ink" src="/studies/line164.webp" alt="" />
                </div>
              )}
            </div>
            {last && <MaterialCamera sample={sample} still={still} />}
          </div>
          <div className="upper">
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
            <div className="jump">
              <button className="leave" onClick={skip}>
                Notes ↘
              </button>
              <button
                ref={menuKey}
                className="indexKey"
                onClick={() => toggle(!menu)}
                aria-expanded={menu}
                aria-controls="directory"
              >
                {menu ? "Close" : "Index"}
                <i />
              </button>
            </div>
          </div>
          {front && (
            <div
              className={introduced ? "mast returning" : "mast"}
              style={{
                clipPath: `inset(0 0 ${100 * (1 - cut(opening, 0.7, 1))}% 0)`,
              }}
            >
              <h1>
                <span>Between</span>{" "}
                <span>
                  <em>the Lines</em>
                </span>
              </h1>
              <p>
                Barcelona Pavilion <i /> A study in light
              </p>
            </div>
          )}
          {!front && chapter > 0 && chapter < 5 && (
            <div className="annotation" inert={menu} key={chapter}>
              <div className="leader" />
              <p>{notes[chapter]}</p>
              {chapter === 3 && !still && (
                <button
                  className="traceDoor"
                  onClick={() => go(mid ? 0.59 : points[3])}
                >
                  {mid
                    ? still
                      ? "Glass study"
                      : "Step through →"
                    : "Align the drawing ⌖"}
                </button>
              )}
            </div>
          )}
          {last && (
            <div className="finish" inert={menu}>
              <h2>{study ? material : "In the details"}</h2>
              <p aria-live="polite">
                {study ? caption : "Choose a surface to move closer."}
              </p>
              <div>
                {samples.map(([name], i) => (
                  <button
                    key={name}
                    onClick={() => select(i)}
                    aria-pressed={sample === i}
                  >
                    <i
                      style={{
                        backgroundImage: `url(/studies/m${i}.webp)`,
                      }}
                    />
                    {name}
                  </button>
                ))}
              </div>
              {study && (
                <button className="restore" onClick={fold}>
                  ↙ Full room
                </button>
              )}
            </div>
          )}
          <div className="way" inert={menu}>
            <button
              onClick={() =>
                chapter === 5
                  ? last
                    ? skip()
                    : go(points[5])
                  : go(points[chapter + 1])
              }
            >
              <Arrow />
              {chapter === 0
                ? "Scroll into the pavilion"
                : chapter === 5
                  ? last
                    ? "Exhibition notes"
                    : "Explore materials"
                  : "Next · " + stations[chapter + 1]}
            </button>
            <button
              className="current"
              onClick={() => {
                toggle(true);
                requestAnimationFrame(() =>
                  menuKey.current?.focus({ preventScroll: true }),
                );
              }}
            >
              {stations[chapter]} <i>＋</i>
            </button>
          </div>
          {(pending || failed) && (
            <div className="buffer" role="status">
              {failed ? "Still views available" : "Developing the view…"}
            </div>
          )}
          <div
            id="directory"
            hidden={!menu}
            onKeyDown={(e) => {
              if (e.key === "Escape") toggle(false);
            }}
          >
            <div>
              {stations.map((title, i) => (
                <button
                  key={title}
                  aria-current={chapter === i ? "step" : undefined}
                  onClick={() => go(points[i])}
                >
                  {title}
                </button>
              ))}
            </div>
            <div>
              <a href="/residence">Canopy House ↗</a>
              <a href="/studio">Studio ↗</a>
              <a href="/enquiry">Project enquiry ↗</a>
              <button onClick={skip}>Film credits ↓</button>
            </div>
          </div>
        </section>
      </div>
      <Colophon />
    </main>
  );
}
