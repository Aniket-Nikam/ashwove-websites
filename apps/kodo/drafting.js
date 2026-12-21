// Each path lives in model coordinates, projected with the same lens as the GLB.
import { Vector3 } from "three";
const ns = "http://www.w3.org/2000/svg";
const path = (d, klass = "") => '<path class="' + klass + '" d="' + d + '"/>';
export function drafting(stage) {
  const svg = document.createElementNS(ns, "svg");
  svg.id = "drawing";
  svg.setAttribute("aria-hidden", "true");
  stage.insertBefore(svg, document.querySelector("#dots"));
  const v = new Vector3();
  return (cam, i, t, brake, phase) => {
    const point = ([x, y, z]) => {
      v.set(x, y, z).project(cam);
      return [((v.x + 1) * innerWidth) / 2, ((1 - v.y) * innerHeight) / 2]
        .map((n) => n.toFixed(1))
        .join(",");
    };
    const line = (a, b, k) => path("M" + point(a) + "L" + point(b), k);
    const arc = (x, y, z, r, s = 0, e = Math.PI * 2, k = "dotted") =>
      path(
        Array.from({ length: 73 }, (_, j) => {
          const a = s + ((e - s) * j) / 72;
          return (
            (j ? "L" : "M") +
            point([x, y + r * Math.cos(a), z + r * Math.sin(a)])
          );
        }).join(""),
        k,
      );
    let marks = "";
    if (i === 1) {
      marks += arc(0.18, -0.163, -0.135, 0.129);
      marks += line(
        [0.18, -0.163, -0.135],
        [
          0.18,
          -0.163 + 0.129 * Math.cos(phase),
          -0.135 + 0.129 * Math.sin(phase),
        ],
        "axis",
      );
    }
    if (i === 3) {
      const lo = [0.25, -0.26, -1.06],
        hi = [0.25, 0.594, -0.704];
      marks += line(lo, hi, "axis");
      for (let j = 0; j <= 42; j++) {
        let p = lo.map((x, n) => x + ((hi[n] - x) * j) / 42);
        const f = j % 7 ? 0.016 : 0.054;
        marks += line(
          p,
          [p[0], p[1] + f * 0.417, p[2] - f],
          j % 7 ? "" : "axis",
        );
      }
    }
    if (i === 4) {
      marks += arc(0.164 + 0.21 * brake, -0.26, -1.06, 0.25);
      marks += line([0, -0.26, -1.06], [0.54, -0.26, -1.06], "axis");
    }
    if (i === 5)
      marks +=
        arc(-0.166, -0.26, 1.015, 0.214, -1.3, 1.55, "axis") +
        arc(-0.166, -0.26, 0.285, 0.134, 1.7, 4.6, "axis");
    if (i === 6) {
      for (let j = -7; j <= 7; j++)
        marks += line(
          [-0.22, -0.786, 1.015 + j * 0.038],
          [0.22, -0.786, 1.015 + j * 0.038],
          j % 7 ? "dotted" : "axis",
        );
      marks += line([0, -0.786, 0.65], [0, -0.786, 1.36], "axis");
    }
    if (i === 9)
      marks += line([-0.036, 0.527, -0.67], [-0.036, 0.527, -1.62], "dotted");
    svg.style.opacity = Math.min(1, Math.max(0, (t - 0.49) * 3));
    if (svg.innerHTML !== marks) svg.innerHTML = marks;
  };
}
