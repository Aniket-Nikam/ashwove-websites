import { useId } from "react";
import { shades } from "./Atelier";

// Reflect the same long softbox and dark studio flags in the cap and glass.
export function Bottle({ id }: { id: number }) {
  const key = useId();
  const ref = (s: string) => "url(#" + key + s + ")";
  const silver = [
    "#10101b",
    "#5c5a64",
    "#f9fcff",
    "#a4b5c7",
    "#fff",
    "#e6e8ed",
    "#888b94",
    "#26252d",
    "#100d10",
    "#6a707a",
    "#f8faff",
    "#343138",
  ];
  return (
    <svg
      className="bottle"
      viewBox="0 0 210 366"
      aria-hidden="true"
      style={{ color: shades[id][1] }}
    >
      <defs>
        <linearGradient id={key + "cap"}>
          {silver.map((c, i) => (
            <stop
              key={i}
              offset={
                [
                  0, 0.035, 0.09, 0.14, 0.17, 0.27, 0.47, 0.71, 0.78, 0.925,
                  0.97, 1,
                ][i]
              }
              stopColor={c}
            />
          ))}
        </linearGradient>
        <linearGradient id={key + "body"}>
          {[
            "black",
            "black",
            "white",
            "white",
            "white",
            "black",
            "black",
            "white",
            "black",
          ].map((c, i) => (
            <stop
              key={i}
              offset={[0, 0.047, 0.09, 0.2, 0.43, 0.64, 0.87, 0.955, 1][i]}
              stopColor={c}
              stopOpacity={
                [0.74, 0.48, 0.37, 0.07, 0, 0.05, 0.57, 0.16, 0.65][i]
              }
            />
          ))}
        </linearGradient>
        <linearGradient id={key + "base"} x2="0" y2="1">
          <stop stopOpacity=".59" />
          <stop offset=".09" stopOpacity=".05" />
          <stop offset=".7" stopOpacity="0" />
          <stop offset=".87" stopOpacity=".5" />
          <stop offset=".94" stopColor="#fff" stopOpacity=".5" />
          <stop offset="1" stopOpacity=".95" />
        </linearGradient>
        <path
          id={key + "jar"}
          d="M16 203Q19 174 56 169H154Q192 174 194 203L201 315Q203 346 179 353Q108 369 31 353Q6 348 9 315Z"
        />
      </defs>
      <use
        href={"#" + key + "jar"}
        fill="currentColor"
        stroke="#222"
        strokeWidth="1.3"
      />
      <use href={"#" + key + "jar"} fill={ref("body")} />
      <use href={"#" + key + "jar"} fill={ref("base")} />
      <path
        d="M16 323Q23 351 104 348T195 321M20 207Q19 187 55 178"
        fill="none"
        stroke="#fff"
        strokeOpacity=".62"
        strokeWidth="3"
      />
      <path
        fill="#fff"
        opacity=".81"
        d="M28 212Q31 194 46 193L41 286L24 296ZM177 194Q187 199 187 216L191 306L188 296Z"
      />
      <path
        fill="#fff"
        opacity=".32"
        d="M48 195Q69 186 110 192L56 197L49 249Z"
      />
      <ellipse cx="105" cy="179" rx="59" ry="11" opacity=".44" />
      <rect x="59" y="145" width="92" height="34" rx="8" fill={ref("cap")} />
      <path
        d="M47 13Q46 3 105 3T163 13V161Q163 170 105 170T47 161Z"
        fill={ref("cap")}
        stroke="#35333c"
      />
      <ellipse
        cx="105"
        cy="12"
        rx="57"
        ry="8"
        fill="#858895"
        stroke="white"
        strokeWidth="1.5"
      />
      <path
        d="M49 156Q105 168 161 156"
        fill="none"
        stroke="#141414"
        strokeWidth="2"
      />
      <g
        textAnchor="middle"
        fill={[5, 6, 7, 10].includes(id) ? "#151622" : "white"}
        fontFamily="Manrope,sans-serif"
      >
        <text x="105" y="259" fontSize="34" letterSpacing="-3" fontWeight="800">
          Vellum
        </text>
        <text x="105" y="278" fontSize="9" letterSpacing="1.5">
          NAIL COLOUR
        </text>
        <text x="105" y="312" fontSize="10">
          12 ml
        </text>
      </g>
    </svg>
  );
}
export function Mark() {
  return (
    <svg
      viewBox="0 0 48 44"
      className="mark"
      aria-hidden="true"
      fill="currentColor"
    >
      <path d="M2 4C13 -5 25 15 22 39C10 33 -3 10 2 4ZM46 4C35 -5 23 15 26 39C38 33 51 10 46 4Z" />
    </svg>
  );
}
