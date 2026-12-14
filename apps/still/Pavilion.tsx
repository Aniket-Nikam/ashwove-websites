import React, { useState, useRef, useLayoutEffect } from "react";
import { project } from "./film/projector";
import { Plan, Trace } from "./Plan";
import "./pavilion.css";
const film = new URL("./film/public/court.mp4", import.meta.url).href;
const startImage = new URL("./film/public/pool.webp", import.meta.url).href;
const steps = [
  {
    name: "Arrival",
    frame: 0,
    title: "The Open Room",
    text: "A study of light in the Barcelona Pavilion",
    detail:
      "Follow the line from the pool to the pair of chairs. The amber wedge shows which way the camera faces.",
  },
  {
    name: "Water",
    frame: 30,
    title: "A second horizon",
    text: "In the pool, a dark line of stone separates the trees from their reflection.",
    detail:
      "Watch the rim at the far side of the pool. The reflection falls away as the camera rises above the terrace.",
  },
  {
    name: "Approach",
    frame: 87,
    title: "Inside begins here",
    text: "The roof casts its shade onto the terrace long before we reach the glass.",
    detail:
      "The dark stone wall extends beyond the doors. Its leading edge divides the open seating area from the route inside.",
  },
  {
    name: "Threshold",
    frame: 164,
    title: "The glass doors",
    text: "An edge, a reflection, then an opening wide enough to pass through.",
    detail:
      "One glass leaf catches the dark stone. The other reflects the forest. Trace the edges to see the gap between them.",
  },
  {
    name: "Interior",
    frame: 265,
    title: "A turn toward light",
    text: "The passage widens. A wall of amber stone comes into view as the camera turns.",
    detail:
      "A gap beside the stone lets light reach around the end of the wall. The floor runs through to the glass.",
  },
  {
    name: "Materials",
    frame: 383,
    title: "Stone, cut and paired",
    text: "Veins meet along a horizontal seam, repeating the pattern above and below.",
    detail:
      "Follow the bands of pale stone across the seam. The reflection here comes from the arrangement of the slabs.",
  },
];
const breaks = [0, 14, 56, 126, 216, 307, 384];
const points = [0, 0.14, 0.34, 0.54, 0.74, 1];
function travel(x: number, input: number[], output: number[]) {
  let i = 0;
  while (i < input.length - 2 && x > input[i + 1]) i++;
  return (
    output[i] +
    ((x - input[i]) / (input[i + 1] - input[i])) * (output[i + 1] - output[i])
  );
}
const frames = steps.map((s) => s.frame);
const image = (n: number) => (n ? "/studies/" + n + ".webp" : startImage);
const samples = [
  ["Stone", "The pale veins reverse across the central joint.", "32% 38%"],
  [
    "Leather",
    "Rows of recessed buttons break the light across the seat back.",
    "22% 64%",
  ],
  [
    "Floor",
    "Long joints in the pale floor carry the eye toward the glass.",
    "63% 98%",
  ],
];
function Study({ id, close }: { id: number; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [sample, select] = useState(0);
  const [amount, slide] = useState(66);
  const chapter = steps[id];
  useLayoutEffect(() => {
    const d = dialog.current!;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={dialog}
      className="folio"
      aria-label={chapter.name + " study"}
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
    >
      <div className="sheet">
        <button className="shut" onClick={close}>
          Close ×
        </button>
        <div className="folioArt">
          {id === 0 ? (
            <Plan progress={0} />
          ) : (
            <>
              <img src={image(id)} alt={chapter.title} />
              {id === 5 ? (
                <div
                  className="specimen"
                  key={sample}
                  style={{
                    backgroundImage: "url(" + image(id) + ")",
                    backgroundPosition: samples[sample][2],
                  }}
                />
              ) : (
                <div
                  className="ink"
                  style={
                    {
                      "--divider": amount + "%",
                      clipPath: "inset(0 " + (100 - amount) + "% 0 0)",
                    } as React.CSSProperties
                  }
                >
                  <Trace chapter={id} frame={chapter.frame} />
                </div>
              )}
            </>
          )}
        </div>
        <div className="folioText">
          <h2>
            {id === 0
              ? "The camera path"
              : id === 5
                ? "Material study"
                : chapter.title}
          </h2>
          <p aria-live="polite">
            {id === 5 ? samples[sample][1] : chapter.detail}
          </p>
          {id === 5 ? (
            <div className="swatches">
              {samples.map(([label], i) => (
                <button
                  key={label}
                  aria-pressed={sample === i}
                  onClick={() => select(i)}
                >
                  {label}
                </button>
              ))}
            </div>
          ) : id !== 0 ? (
            <label>
              Reveal the drawing
              <input
                type="range"
                min={0}
                max={100}
                value={amount}
                onChange={(e) => slide(+e.target.value)}
              />
            </label>
          ) : (
            <a href="/residence">Visit Canopy House ↗</a>
          )}
        </div>
      </div>
    </dialog>
  );
}
export function Pavilion({ start }: { start: number }) {
  const view = useRef<HTMLCanvasElement>(null),
    stage = useRef<HTMLElement>(null);
  const [frame, setFrame] = useState(0);
  const [study, inspect] = useState<number | null>(null);
  const [failed, fail] = useState(false);
  const [pending, wait] = useState(false);
  const [reduced, reduce] = useState(
    matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [visible, reveal] = useState(false);
  const still = reduced || failed;
  const size = () => stage.current!.offsetHeight;
  const distance = () => stage.current!.parentElement!.offsetHeight - size();
  const go = (ratio: number) =>
    window.scrollTo({
      top: ratio * distance(),
      behavior: still ? "instant" : "smooth",
    });
  const skip = () => {
    document.getElementById("afterword")?.focus({ preventScroll: true });
    window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" });
  };
  useLayoutEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => reduce(media.matches);
    media.addEventListener("change", update);
    scrollTo(0, start * size());
    return () => media.removeEventListener("change", update);
  }, []);
  useLayoutEffect(() => {
    let pos = 0,
      goal = 0,
      raf = 0,
      last = 0,
      requested = -1,
      shown = -1,
      timer = 0;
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
      const dt = Math.min(48, now - last);
      last = now;
      pos += (goal - pos) * (1 - Math.exp(-dt / 74));
      if (Math.abs(pos - goal) < 0.4) pos = goal;
      seek(Math.round(pos));
      if (pos !== goal) raf = requestAnimationFrame(ease);
    }
    function update() {
      const ratio = Math.max(0, Math.min(1, scrollY / distance()));
      goal = travel(ratio, points, frames);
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
  const chapter = breaks.findIndex((v) => v > frame) - 1;
  const info = steps[chapter];
  const progress = travel(frame, frames, points);
  // The edges move with the rendered pose, even when the network is behind.
  const ease = (a: number, b: number) => {
    const t = Math.max(0, Math.min(1, (frame - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  const left = ease(197, 228) - ease(285, 311);
  const right = ease(42, 68) - ease(105, 135) + ease(303, 336);
  const strength = still
    ? 1
    : [
        1 - ease(6, 14),
        ease(14, 22) - ease(43, 56),
        ease(63, 75) - ease(103, 117),
        ease(129, 143) - ease(199, 216),
        ease(223, 238) - ease(281, 302),
        ease(328, 348),
      ][chapter];
  const trace = still
    ? 0.85
    : Math.max(
        0,
        Math.min(
          1,
          1.6 - Math.abs(frame - info.frame) / (chapter === 1 ? 11 : 22),
        ),
      );
  return (
    <main className="pavilion">
      <div className="walk">
        <section
          ref={stage}
          className={"stage visit scene" + chapter}
          aria-label="Barcelona Pavilion cinematic study"
        >
          <div className="opening">
            <div
              className="screenArt"
              style={
                {
                  "--left": left * 28 + "%",
                  "--right": right * 29 + "%",
                  "--shade": strength,
                } as React.CSSProperties
              }
            >
              <img
                src={image(still ? chapter : 0)}
                fetchPriority="high"
                alt={info.text}
              />
              <canvas
                ref={view}
                data-frame={frame}
                width={1344}
                height={756}
                style={{ visibility: visible && !still ? "visible" : "hidden" }}
              />
              {chapter > 0 && trace > 0 && (
                <div className="guide" style={{ opacity: trace }}>
                  <Trace frame={frame} chapter={chapter} />
                </div>
              )}
            </div>
            <div
              className="words"
              style={{
                visibility: strength < 0.08 ? "hidden" : "visible",
                opacity: strength,
                transform: "translateY(" + (1 - strength) * 12 + "px)",
              }}
            >
              <h1>{info.title}</h1>
              <p>{info.text}</p>
              {chapter !== 0 && (
                <button
                  onClick={() => inspect(chapter)}
                  className="noteLink"
                  key={chapter}
                >
                  {
                    [
                      "",
                      "Trace the pool",
                      "Study the wall",
                      "Trace the doors",
                      "Study the turn",
                      "Explore finishes",
                    ][chapter]
                  }{" "}
                  <span>＋</span>
                </button>
              )}
            </div>
            <button
              className="planKey"
              style={{
                opacity: strength,
                visibility: strength < 0.08 ? "hidden" : "visible",
              }}
              aria-label="View camera path"
              title="View camera path"
              onClick={() => inspect(0)}
            >
              <Plan progress={frame / 383} />
            </button>
          </div>
          <div className="dock">
            <button
              className="forward"
              onClick={() => (chapter === 5 ? skip() : go(points[chapter + 1]))}
            >
              <span>↓</span>
              {chapter === 0
                ? "Scroll to enter"
                : chapter === 5
                  ? "Project notes"
                  : "Continue"}
            </button>
            <div className="rail">
              <div
                className="measures"
                style={{ "--pos": progress * 100 + "%" } as React.CSSProperties}
              >
                <input
                  aria-label="Move through the pavilion"
                  aria-valuetext={info.name}
                  type="range"
                  min={0}
                  max={still ? 5 : 383}
                  value={still ? chapter : frame}
                  onChange={(e) =>
                    scrollTo(
                      0,
                      distance() *
                        (still
                          ? points[+e.target.value]
                          : travel(+e.target.value, frames, points)),
                    )
                  }
                />
              </div>
              <div className="chapters">
                <select
                  aria-label="Choose a chapter"
                  value={chapter}
                  onChange={(e) => go(points[+e.target.value])}
                >
                  {steps.map((s, i) => (
                    <option key={s.name} value={i}>
                      {s.name}
                    </option>
                  ))}
                </select>
                {steps.map((s, i) => (
                  <button
                    style={{ left: points[i] * 100 + "%" }}
                    aria-current={chapter === i ? "step" : undefined}
                    key={s.name}
                    onClick={() => go(points[i])}
                  >
                    {s.name}
                  </button>
                ))}
              </div>
            </div>
            <button
              className="skip"
              onClick={() => (chapter === 5 ? go(0) : skip())}
            >
              {chapter === 5 ? "Return ↑" : "Skip film ↘"}
            </button>
          </div>
          {(pending || failed) && (
            <div className="buffer" role="status">
              {failed
                ? "Film unavailable. Still views active."
                : "Loading the next view…"}
            </div>
          )}
        </section>
      </div>
      <section id="afterword" tabIndex={-1}>
        <div>
          <h2>
            The Barcelona
            <br />
            Pavilion
          </h2>
          <p>
            Ludwig Mies van der Rohe and Lilly Reich designed the German
            Pavilion for the 1929 Barcelona International Exposition.
          </p>
          <p>
            STILL is a fictional practice. Ashwove Studio adapted the model for
            this portfolio study, moving the chairs, rebuilding the finishes and
            lighting, and setting the pavilion in a forest.
          </p>
          <button className="noteLink" onClick={() => go(0)}>
            Return to the pool ↑
          </button>
        </div>
        <div>
          <Plan progress={1} />
          <p>
            Model by <a href="https://pbrt.org/scenes-v3">Hamza Cheggour</a> ·{" "}
            <a href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a>
            <br />
            Forest by{" "}
            <a href="https://polyhaven.com/a/forest_slope">Andreas Mischok</a> ·
            CC0
          </p>
          <a href="/residence" className="link">
            Next project · Canopy House ↗
          </a>
        </div>
      </section>
      {study !== null && <Study id={study} close={() => inspect(null)} />}
    </main>
  );
}
