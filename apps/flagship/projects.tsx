export const projects = [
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
  {
    slug: "frequency",
    name: "F–01 FREQUENCY",
    kind: "Music & product",
    cover: "deck",
    intro: "A cassette player you can actually listen to.",
    story:
      "A product page can describe the weight of a switch. Here, the visitor gets to press it. The same player connects the listening room and the product guide.",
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
      "Choosing a colour and booking a treatment usually happen in separate places. VELLUM carries the chosen look from the mirror into a single appointment plan.",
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
];
type Project = (typeof projects)[number];
export function Cover({
  project: p,
  detail = false,
}: {
  project: Project;
  detail?: boolean;
}) {
  const Tag = detail ? "h1" : "h3";
  const content = (
    <>
      <div className="art">
        <img
          src={"/" + p.cover + ".webp"}
          decoding="async"
          loading={detail || p.slug === "little-rill" ? "eager" : "lazy"}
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
      <div className="credit">
        <span>{p.kind}</span>
        {detail ? (
          <span>Self-initiated concept</span>
        ) : (
          <span>
            View project <b>↗</b>
          </span>
        )}
      </div>
    </>
  );
  return detail ? (
    <div className={"cover " + p.slug}>{content}</div>
  ) : (
    <a href={"/work/" + p.slug} className={"cover " + p.slug}>
      {content}
    </a>
  );
}
export function Study({ project: p }: { project: Project }) {
  const next = projects[(projects.indexOf(p) + 1) % 3];
  return (
    <article>
      <Cover project={p} detail />
      <div className="intro">
        <h2>{p.intro}</h2>
        <p>{p.story}</p>
        <small>Self-initiated portfolio concept by Ashwove Studio</small>
      </div>
      {p.scenes.map(([image, title, text], i) => (
        <figure key={image}>
          <figcaption>
            <h3>{title}</h3>
            <p>{text}</p>
          </figcaption>
          <a
            href={"/" + image + ".webp"}
            target="_blank"
            rel="noopener"
            aria-label={"Open full-size capture in a new tab. " + title}
          >
            <img
              decoding="async"
              loading={i ? "lazy" : "eager"}
              src={"/" + image + ".webp"}
              alt={p.name + " website. " + title}
            />
            <span>↗</span>
          </a>
        </figure>
      ))}
      <a className="next" href={"/work/" + next.slug}>
        Next project <strong>{next.name} ↗</strong>
      </a>
    </article>
  );
}
