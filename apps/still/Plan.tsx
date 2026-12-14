import React from "react";
type Point = [number, number, number];
const keys = [
  [-14, 9.8, 2.48, 15, 1.3, 29],
  [-11, 8.95, 2.59, 16, 1.8, 29],
  [-7, 7.4, 2.94, 15, 0.2, 28],
  [-3, 6.08, 3.1, 9, -1, 26],
  [0.25, 5.42, 3.04, 3, -1, 24],
  [3, 5.17, 2.98, 0.4, -0.6, 23],
  [5.21, 5.16, 2.94, 1, -0.8, 22],
  [7.22, 5.13, 2.9, 9, -1.4, 22],
  [8.8, 5.28, 2.84, 24, -2, 23],
  [10.7, 5.54, 2.76, 43, -2, 24],
  [12.4, 5.65, 2.69, 61, -2.7, 25],
  [13.3, 5.68, 2.65, 72, -2.6, 26],
];
// The same uniform cubic spline and 36 mm film gate as film/render.py.
function pose(progress: number) {
  const q = progress * (keys.length - 1),
    k = Math.floor(q),
    u = q - k;
  const weights = [
    (1 - u) ** 3,
    4 - 6 * u * u + 3 * u ** 3,
    1 + 3 * u + 3 * u * u - 3 * u ** 3,
    u ** 3,
  ];
  return keys[0].map((_, axis) =>
    weights.reduce(
      (v, w, i) =>
        v +
        (w * keys[Math.max(0, Math.min(keys.length - 1, k + i - 1))][axis]) / 6,
      0,
    ),
  );
}
function locator(progress: number) {
  const [x, z, , bearing] = pose(progress);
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
export function Plan({ progress }: { progress: number }) {
  return (
    <svg
      className="map"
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

function rectangle(x: number, z: number, X: number, Z: number): Point[] {
  return [
    [x, z, 1.55],
    [x, z, 4.41],
    [X, Z, 4.41],
    [X, Z, 1.55],
    [x, z, 1.55],
  ];
}
const traces: Point[][][] = [
  [],
  [
    [
      [-4.52, 1.61, 1.5],
      [-4.52, 10.77, 1.5],
    ],
    [
      [-4.52, 1.61, 1.29],
      [-4.52, 10.77, 1.29],
    ],
  ],
  [rectangle(-0.19, 4.31, 4.88, 4.31)],
  [rectangle(4.88, 6.51, 5.47, 5.74), rectangle(4.9, 4.38, 5.81, 4.67)],
  [
    [
      [12.15, -0.01, 1.49],
      [12.15, -0.01, 4.49],
      [17.76, -0.01, 4.49],
    ],
  ],
  [
    [
      [12.15, -0.01, 2.99],
      [17.76, -0.01, 2.99],
    ],
    [
      [14.955, -0.01, 1.49],
      [14.955, -0.01, 4.49],
    ],
  ],
];
export function Trace({ chapter, frame }: { chapter: number; frame: number }) {
  const [x, z, h, b, p, lens] = pose(frame / 383);
  const a = (b * Math.PI) / 180,
    r = (p * Math.PI) / 180;
  function project([X, Z, H]: Point) {
    const ahead = (X - x) * Math.cos(a) - (Z - z) * Math.sin(a);
    const depth = ahead * Math.cos(r) + (H - h) * Math.sin(r);
    if (depth < 0.35) return null;
    const k = (1344 * lens) / (36 * depth);
    return [
      672 + k * ((X - x) * Math.sin(a) + (Z - z) * Math.cos(a)),
      378 - k * ((H - h) * Math.cos(r) - ahead * Math.sin(r)),
    ];
  }
  return (
    <svg
      aria-hidden="true"
      className="tracing"
      viewBox="0 0 1344 756"
      preserveAspectRatio="xMidYMid slice"
    >
      {traces[chapter].map((points, i) => {
        const xy = points.map(project);
        if (xy.some((v) => !v)) return null;
        return (
          <polyline
            key={i}
            pathLength="1"
            fill="none"
            points={xy.join(" ")}
            vectorEffect="non-scaling-stroke"
          />
        );
      })}
    </svg>
  );
}
