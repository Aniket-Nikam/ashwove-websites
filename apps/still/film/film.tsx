import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { count, fps, project } from "./projector";
import "@fontsource-variable/manrope/index.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "./film.css";

const copy = [
  ["The open", "room", "A spatial study after the Barcelona Pavilion"],
  [
    "Beneath the",
    "roof",
    "The roof reaches past the glass. Shade begins well before the door.",
  ],
  [
    "A narrow",
    "passage",
    "The opening between two glass leaves draws the eye along the stone wall.",
  ],
  [
    "Around the",
    "wall",
    "At the end of the wall, the passage opens into a room lit from two sides.",
  ],
  [
    "A place to",
    "sit",
    "Two chairs turn toward the light, sheltered by a wall of bookmatched stone.",
  ],
];
const keys = [
  [-14, 9.8, 15],
  [-11, 8.95, 16],
  [-7, 7.4, 15],
  [-3, 6.08, 9],
  [0.25, 5.42, 3],
  [3, 5.17, 0.4],
  [5.21, 5.16, 1],
  [7.22, 5.13, 9],
  [8.8, 5.28, 24],
  [10.7, 5.54, 43],
  [12.4, 5.65, 61],
  [13.3, 5.68, 72],
];
function locator(progress: number) {
  const q = progress * (keys.length - 1),
    k = Math.floor(q),
    u = q - k;
  const weights = [
    (1 - u) ** 3,
    4 - 6 * u * u + 3 * u ** 3,
    1 + 3 * u + 3 * u * u - 3 * u ** 3,
    u ** 3,
  ];
  const [x, z, bearing] = [0, 1, 2].map((axis) =>
    weights.reduce(
      (v, w, i) =>
        v +
        (w * keys[Math.max(0, Math.min(keys.length - 1, k + i - 1))][axis]) / 6,
      0,
    ),
  );
  return (
    "translate(" +
    (x + 18) * 5 +
    " " +
    (z + 7) * 5 +
    ") rotate(" +
    -bearing +
    ")"
  );
}
function Plan({ progress }: { progress: number }) {
  return (
    <svg
      className="plan"
      viewBox="0 0 210 101"
      fill="none"
      aria-label="Camera position on the pavilion plan"
      role="img"
    >
      <path
        d="M2 7H202V92H2Z M2 43H67V88H2Z M83 6H201V73H83Z"
        stroke="currentColor"
        opacity=".55"
        strokeWidth=".8"
      />
      <path d="M2 43H67V88H2Z" fill="#b8d6de" opacity=".22" />
      <path
        d="M2 17H96M89 56H134M151 35H179M154 11H201V69H173"
        stroke="currentColor"
        strokeWidth="2.4"
      />
      <path
        d="M119 56V24H165M114 68H172M190 22V59M115 56L119 58M115 68L118 64"
        stroke="currentColor"
      />
      <path
        d="M21 84C72 68 72 59 118 61S142 65 157 63"
        stroke="currentColor"
        strokeDasharray="2 3"
      />
      <g transform={locator(progress)}>
        <path d="M0 0L18 -10V10Z" fill="#ffcc74" opacity=".6" />
        <circle r="4" fill="#ffcc74" stroke="#312e21" strokeWidth="1" />
      </g>
    </svg>
  );
}
function Film() {
  const automatic = useRef(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const credits = useRef<HTMLDialogElement>(null);
  const [frame, show] = useState(-1);
  const [error, fail] = useState(false);
  const [playing, play] = useState(false);
  const [reduced, reduce] = useState(
    matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const extent = () => document.documentElement.scrollHeight - innerHeight;
  const go = (n: number) => window.scrollTo(0, (extent() * n) / (count - 1));
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const player = project(canvas.current!, show, () => fail(true));
    let goal = 0,
      position = 0,
      tick = 0,
      last = 0;
    function settle(now: number) {
      tick = 0;
      const dt = Math.min(40, now - last);
      last = now;
      position += (goal - position) * (1 - Math.exp(-dt / 76));
      if (Math.abs(position - goal) < 0.45) position = goal;
      player.request(Math.round(position));
      if (position !== goal) tick = requestAnimationFrame(settle);
    }
    function update() {
      const ratio = Math.min(1, Math.max(0, scrollY / extent()));
      const n = media.matches
        ? [0, 109, 192, 272, 383][Math.min(4, Math.floor(ratio * 5))]
        : Math.round(ratio * (count - 1));
      goal = n;
      if (media.matches || automatic.current) {
        cancelAnimationFrame(tick);
        tick = 0;
        position = goal;
        player.request(n);
      } else if (!tick) {
        last = performance.now();
        tick = requestAnimationFrame(settle);
      }
    }
    const stop = () => play(false);
    const key = (e: KeyboardEvent) => {
      if (
        ["ArrowUp", "ArrowDown", "PageDown", "PageUp", "Home", "End"].includes(
          e.key,
        )
      )
        stop();
    };
    window.addEventListener("keydown", key);
    const change = () => {
      stop();
      reduce(media.matches);
      update();
    };
    update();
    window.addEventListener("scroll", update);
    window.addEventListener("resize", update);
    media.addEventListener("change", change);
    window.addEventListener("wheel", stop, { passive: true });
    const touch = (e: TouchEvent) => {
      if (!(e.target as Element).closest("button")) stop();
    };
    window.addEventListener("touchstart", touch, { passive: true });
    return () => {
      cancelAnimationFrame(tick);
      window.removeEventListener("keydown", key);
      player.close();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      media.removeEventListener("change", change);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", touch);
    };
  }, []);
  useEffect(() => {
    automatic.current = playing;
    if (!playing) return;
    const first = frame >= count - 1 ? 0 : Math.max(0, frame);
    const start = performance.now();
    let raf = 0;
    function run(now: number) {
      const n = Math.min(
        count - 1,
        first + Math.max(0, Math.floor(((now - start) * fps) / 1000)),
      );
      go(n);
      if (n < count - 1) raf = requestAnimationFrame(run);
      else play(false);
    }
    raf = requestAnimationFrame(run);
    return () => cancelAnimationFrame(raf);
  }, [playing]);
  const current = Math.max(frame, 0),
    p = current / (count - 1);
  const breaks = [0, 0.19, 0.4, 0.61, 0.795, 1];
  const index = breaks.slice(1, -1).filter((v) => v <= p).length;
  const intensity = reduced
    ? 1
    : Math.min(
        1,
        index === 4 ? 1 : (breaks[index + 1] - p) * 40,
        index === 0 ? 1 : (p - breaks[index]) * 40,
      );
  const [title, em, note] = copy[index];
  return (
    <main>
      <section className="screen" aria-label="The open room">
        <div className="picture">
          <img
            src="/pool.webp"
            alt="A low stone pavilion beside a forest pool"
          />
          <canvas
            width="1344"
            height="756"
            ref={canvas}
            style={{ visibility: frame < 0 ? "hidden" : "visible" }}
            aria-label={note}
            data-frame={frame}
          />
        </div>
        <header>
          <div className="brand">
            <svg width="39" viewBox="0 0 40 36" fill="currentColor" aria-hidden>
              <path d="M0 34V12l6-3v25zm10 0V7l6-3v30zm10 0V2l6 3v29zm10 0V7l6 3v24z" />
            </svg>{" "}
            STILL
          </div>
          <button
            onClick={() => {
              play(false);
              credits.current?.showModal();
            }}
          >
            Film credits <span>＋</span>
          </button>
        </header>
        <div
          className="captions"
          style={{
            opacity: intensity,
            transform: "translateY(" + (1 - intensity) * 12 + "px)",
          }}
        >
          <h1>
            {title} <em>{em}</em>
          </h1>
          <p>{note}</p>
        </div>
        <Plan progress={p} />
        <div className="controls">
          {!reduced && (
            <button disabled={frame < 0} onClick={() => play(!playing)}>
              {playing
                ? "Ⅱ  Pause"
                : current === count - 1
                  ? "↺  Replay"
                  : "▶  Play film"}
            </button>
          )}
          {error ? (
            <button onClick={() => location.reload()}>Retry film</button>
          ) : (
            <span>
              {frame < 0
                ? "Loading film…"
                : current === count - 1
                  ? "Scroll back ↑"
                  : p < 0.07
                    ? "Scroll to enter ↓"
                    : "Scroll to explore"}
            </span>
          )}
          <input
            type="range"
            aria-label="Film position"
            aria-valuetext={title + " " + em}
            min="0"
            max={count - 1}
            value={current}
            onPointerDown={() => play(false)}
            onChange={(e) => {
              play(false);
              go(+e.target.value);
            }}
            style={{
              background:
                "linear-gradient(to right,#ffcf82 " +
                p * 100 +
                "%,#ffffff61 " +
                p * 100 +
                "%)",
            }}
          />
          <time>
            {String(Math.min(16, Math.floor((current + 1) / fps))).padStart(
              2,
              "0",
            )}{" "}
            / 16 s
          </time>
        </div>
        <dialog ref={credits}>
          <form method="dialog">
            <button>Close ×</button>
          </form>
          <h2>
            The open <em>room</em>
          </h2>
          <p>
            An Ashwove Studio camera study for STILL. This imagined forest
            setting adapts the Barcelona Pavilion by Ludwig Mies van der Rohe
            and Lilly Reich. It is an exhibition pavilion, not a STILL
            commission.
          </p>
          <p>
            <a href="https://github.com/mmp/pbrt-v4-scenes/tree/master/barcelona-pavilion">
              Pavilion model by Hamza Cheggour
            </a>{" "}
            via PBRT,{" "}
            <a href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a>
            . Modified setting, surfaces, seating, lighting and camera.
          </p>
          <p>
            <a href="https://polyhaven.com/a/forest_slope">
              Forest Slope by Andreas Mischok
            </a>
            , Poly Haven, CC0.
          </p>
        </dialog>
      </section>
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<Film />);
