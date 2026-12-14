import { Bottle } from "./Bottle";
import { useState } from "react";
export const projects = [
  {
    slug: "frequency",
    name: "F–01 FREQUENCY",
    kind: "Music & product",
    cover: "deck",
    intro: "A cassette player you can actually listen to.",
    story:
      "For listeners discovering a portable cassette player, the best introduction is to press play. The same player connects the listening room and the product guide.",
    scenes: [
      [
        "room",
        "Choose by the sleeve",
        "Four illustrated sleeves give each recording a place on the table. Pick a tape and the printed label travels into the player, so the selection is visible even before the music starts.",
      ],
      [
        "playing",
        "Press play",
        "A recessed window frames the spinning reels. Transport keys control licensed recordings and the waveform follows the sound. The industrial lettering and printed instructions borrow their scale from real audio equipment.",
      ],
      [
        "keys",
        "Look under the controls",
        "The guide takes the player apart visually. Numbered details connect the window, keys and volume control to short explanations, with a direct route back to listening.",
      ],
    ],
  },
  {
    slug: "vellum",
    name: "VELLUM",
    kind: "Nails & beauty",
    cover: "portrait",
    intro: "From a shade on screen to a plan for the whole visit.",
    story:
      "For nail and beauty clients, choosing a colour and booking a treatment often happen in separate places. VELLUM carries the chosen look from the mirror into a single appointment plan.",
    scenes: [
      [
        "mirror",
        "An introduction in the mirror",
        "A chrome rim holds each photograph as the reflection changes. A matching bottle ties the beauty editorial to the colour a visitor can try next.",
      ],
      [
        "looks",
        "Compare neighbouring shades",
        "A fan of physical-looking samples lets visitors run a finger over the tips or step through them with the keyboard. Shape and finish change the same sample, keeping the colour choice in view.",
      ],
      [
        "estimate",
        "Plan more than one treatment",
        "A manicure and a pedicure can each keep their own look. The planner accounts for removal time, offers relevant choices for each treatment and totals the visit in order. The concept stops at a preview of the enquiry.",
      ],
    ],
  },
  {
    slug: "little-rill",
    name: "Little Rill",
    kind: "Kindergarten",
    cover: "garden",
    intro: "A school visit that starts in the garden.",
    story:
      "Parents need practical answers. Children want to know what a day feels like. Little Rill gives both a way into the same school.",
    scenes: [
      [
        "rill",
        "A garden with a front door",
        "Layers of illustrated leaves, paper edges and moving animals give the garden depth. Above it, a small island of navigation keeps fees, programmes and the visit request within reach.",
      ],
      [
        "book",
        "A day in a child’s hands",
        "Families turn the pages together, from arriving at school to playing outside. The next spread loads before the paper curls back, so the scene stays whole. The day can also be read without motion.",
      ],
    ],
  },
];
type Project = (typeof projects)[number];
const meta = document.querySelector<HTMLMetaElement>(
  'meta[name="ashwove-sites"]',
);
const sites: Record<string, string> = meta
  ? JSON.parse(decodeURIComponent(meta.content))
  : {};
const responsive: Record<string, string> = {
  frequency:
    "On phones, the player and its controls stay together. Listeners can change tapes without losing their place in the product story.",
  vellum:
    "The colour fan works by touch as well as keyboard. On a phone, a compact visit summary keeps the estimate close while clients choose treatments.",
  "little-rill":
    "On small screens, the school day unfolds one scene at a time. Families can compare programmes and try a sample visit request without entering personal details.",
};
const varnish = [
  ["Carmine", "#750524"],
  ["Porcelain", "#f2dccf"],
  ["Oxblood", "#450f19"],
];
function Lacquer() {
  const [chosen, choose] = useState(0);
  return (
    <div className="lacquer">
      <Bottle colour={varnish[chosen][1]} />
      <div role="group" aria-label="Try a VELLUM polish colour">
        {varnish.map(([name, colour], i) => (
          <button
            type="button"
            key={name}
            aria-pressed={i === chosen}
            aria-label={name}
            onClick={() => choose(i)}
          >
            <i style={{ backgroundColor: colour }} />
          </button>
        ))}
        <span aria-live="polite">{varnish[chosen][0]}</span>
      </div>
    </div>
  );
}
function Garden() {
  const root = sites["little-rill"]?.replace(/\/$/, "");
  return root ? (
    <div aria-hidden="true" className="cutouts">
      {["puppet-canopy", "paper-bird", "puppet-poppies"].map((part) => (
        <img
          key={part}
          alt=""
          loading="lazy"
          decoding="async"
          onError={(e) => (e.currentTarget.hidden = true)}
          src={
            root +
            "/wp-content/themes/little-rill/assets/images/" +
            part +
            ".webp"
          }
        />
      ))}
    </div>
  ) : null;
}
export function Cover({
  project: p,
  detail = false,
}: {
  project: Project;
  detail?: boolean;
}) {
  const Tag = detail ? "h1" : "h2";
  return (
    <div
      id={detail ? undefined : p.slug}
      className={"cover " + p.slug}
      role="group"
      aria-label={p.name}
    >
      <div className="art">
        <img
          src={p.slug === "frequency" ? "/deck.svg" : "/" + p.cover + ".webp"}
          srcSet={
            p.slug === "vellum"
              ? "/portrait.webp 920w, /portrait-large.webp 1920w"
              : undefined
          }
          sizes={
            p.slug === "vellum" ? "(max-width: 740px) 100vw, 89vh" : undefined
          }
          decoding="async"
          loading={detail || p.slug === "frequency" ? "eager" : "lazy"}
          fetchPriority={detail ? "high" : "low"}
          alt=""
        />
        {p.slug === "vellum" && (
          <span className="reflection" aria-hidden="true">
            VELLUM
          </span>
        )}
      </div>
      <Tag>
        {p.slug === "frequency" ? (
          <>
            F–01 <br />
            FREQUENCY
          </>
        ) : (
          p.name
        )}
      </Tag>
      {!detail && p.slug === "vellum" && <Lacquer />}
      {!detail && p.slug === "little-rill" && <Garden />}
      <div className="credit">
        <span>
          {!detail && <small>Self-initiated concept</small>}
          {detail
            ? "Self-initiated concept"
            : p.slug === "frequency"
              ? "Play a tape. Explore the player."
              : p.slug === "vellum"
                ? "Choose a shade. Plan a visit."
                : "A day at kindergarten, in paper."}
        </span>
        {detail ? (
          <a href={"/#" + p.slug}>← Return to work</a>
        ) : (
          <a
            className="study-link"
            href={"/work/" + p.slug}
            aria-label={"Case study for " + p.name}
          >
            Case study
          </a>
        )}
        {sites[p.slug] ? (
          <a
            className="live"
            href={sites[p.slug]}
            aria-label={"Explore website for " + p.name}
          >
            Explore website <Arrow />
          </a>
        ) : (
          <span>Live demo unavailable</span>
        )}
      </div>
    </div>
  );
}
export function Study({ project: p }: { project: Project }) {
  const next = projects[projects.indexOf(p) + 1];
  return (
    <article>
      <Cover project={p} detail />
      <div className="intro">
        <h2>{p.intro}</h2>
        <p>{p.story}</p>
        <small>Self-initiated portfolio concept by Ashwove Studio</small>
      </div>
      {p.scenes.map(([image, title, text], i) => (
        <figure key={image} data-project={p.slug}>
          <figcaption>
            <h3>
              <small>
                0{i + 1} / 0{p.scenes.length}　·　Website capture
              </small>
              {title}
            </h3>
            <p>{text}</p>
          </figcaption>
          <a
            href={"/" + image + "-large.webp"}
            target="_blank"
            rel="noopener"
            aria-label={"Open full-size capture in a new tab. " + title}
          >
            <img
              decoding="async"
              loading={i ? "lazy" : "eager"}
              src={"/" + image + ".webp"}
              srcSet={
                "/" + image + ".webp 1440w, /" + image + "-large.webp 2880w"
              }
              sizes="(max-width: 1600px) 92vw, 1480px"
              alt={p.name + " website. " + title}
            />
            <span>Full image ↗</span>
          </a>
        </figure>
      ))}
      <div className="case-exit">
        <p>{responsive[p.slug]}</p>
        <div>
          <a href={"/#" + p.slug}>← Return to work</a>
          {sites[p.slug] && (
            <a className="live" href={sites[p.slug]}>
              Explore website <Arrow />
            </a>
          )}
          <a href={"/enquiry?ref=" + p.slug}>Start a similar project ↗</a>
        </div>
      </div>
      <a className="next" href={next ? "/work/" + next.slug : "/#services"}>
        {next ? "Next project" : "Continue to Ashwove"}
        <strong>{next ? next.name : "Services"} ↗</strong>
      </a>
    </article>
  );
}

function Arrow() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M4 16 16 4M5 4h11v11"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
