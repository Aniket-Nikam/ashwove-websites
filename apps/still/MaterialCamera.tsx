import React, { useLayoutEffect, useRef, useState } from "react";
import { project } from "./film/projector";
import index from "./film/details.json";

const film = new URL("./film/public/details.mp4", import.meta.url).href;
const marks = [
  { x: 824, y: 304, text: "Mirrored grain" },
  { x: 600, y: 400, text: "Tufted seam" },
  { x: 940, y: 400, text: "Steel on stone" },
];
export function MaterialCamera({
  sample,
  still,
}: {
  sample: number;
  still: boolean;
}) {
  const view = useRef<HTMLCanvasElement>(null);
  const target = useRef(sample);
  const [fallback, fail] = useState(false);
  const [shown, set] = useState(-1);
  const start = useRef<() => void>(() => {});
  const fixed = still || fallback;
  const [visited, activate] = useState(false);
  useLayoutEffect(() => {
    if (sample >= 0) activate(true);
  }, [sample]);
  useLayoutEffect(() => {
    if (fixed || !visited) return;
    let route = -1,
      position = 0,
      painted = -1,
      raf = 0,
      then = 0;
    const player = project(
      view.current!,
      (n) => {
        painted = n;
        set(n);
      },
      () => fail(true),
      film,
      index,
    );
    // Each 48-frame track starts at the same lens and camera position.
    // Switch tracks only after backing out to the shared view.
    function tick(now: number) {
      raf = 0;
      const dt = Math.max(0, Math.min(56, now - then)) / 1000;
      then = now;
      if (position === 0) route = target.current;
      if (route < 0) {
        set(-1);
        return;
      }
      const inward = target.current === route;
      const offset = 48 * route;
      if (Math.abs(painted - (offset + Math.round(position))) < 3) {
        position = Math.max(
          0,
          Math.min(47, position + dt * (inward ? 28 : -50)),
        );
      } else if (!inward && Math.floor(painted / 48) !== route) position = 0;
      const next = offset + Math.round(position);
      if (next !== painted) player.request(next);
      if (!inward || position < 47 || painted !== next)
        raf = requestAnimationFrame(tick);
    }
    start.current = () => {
      if (!raf) {
        then = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };
    start.current();
    return () => {
      cancelAnimationFrame(raf);
      player.close();
      start.current = () => {};
    };
  }, [fixed, visited]);
  useLayoutEffect(() => {
    target.current = sample;
    start.current();
  }, [sample]);
  const settled = sample >= 0 && (fixed || shown === 48 * sample + 47);
  const mark = marks[sample];
  // Pan the portrait crop with the lens, keeping the selected detail in view.
  const route = fixed ? sample : Math.floor(shown / 48);
  const amount = fixed
    ? 1
    : (1 - Math.cos((Math.PI * (shown % 48)) / 47)) * 0.5;
  const crop = {
    "--focus": 21 + ([14, 2, 56][route] ?? 0) * amount + "%",
  } as React.CSSProperties;
  return (
    <>
      {fixed ? (
        sample >= 0 && (
          <img
            className="detailStill"
            style={crop}
            src={`/studies/m${sample}.webp`}
            alt=""
          />
        )
      ) : (
        <canvas
          className="detailView"
          width="1344"
          height="756"
          ref={view}
          data-detail={shown}
          style={{ ...crop, visibility: shown > 0 ? "visible" : "hidden" }}
        />
      )}
      {settled && (
        <svg
          className="detailMark"
          viewBox="0 0 1344 756"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden
        >
          <g
            transform={`translate(${mark.x} ${mark.y})`}
            fill="none"
            stroke="currentColor"
          >
            <circle r="9" />
            <circle r="2" fill="currentColor" />
            <path pathLength="1" d="M6 -6 l72 -72 h156" />
            <text fill="currentColor" stroke="none" x="80" y="-90">
              {mark.text}
            </text>
          </g>
        </svg>
      )}
    </>
  );
}
