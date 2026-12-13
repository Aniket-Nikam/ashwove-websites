import { useState } from "react";
import { Arrow } from "./controls";
import { Mark } from "./Pigment";
import {
  Tip,
  useSample,
  shades,
  finishes,
  shapes,
  numberParam,
} from "./Atelier";

export const services = [
  {
    group: "Manicures",
    name: "Bare manicure",
    time: 35,
    price: 42,
    detail: "Shape, cuticle care, a soft buff and oil. No polish.",
  },
  {
    group: "Manicures",
    name: "Lacquer manicure",
    time: 50,
    price: 58,
    detail:
      "Natural nail care with two coats of air-dry colour. Allow extra drying time.",
  },
  {
    group: "Manicures",
    name: "Gel manicure",
    time: 65,
    price: 78,
    detail: "A fine layer of lamp-cured colour over your natural nails.",
  },
  {
    group: "Pedicures",
    name: "Lacquer pedicure",
    time: 60,
    price: 72,
    detail: "A warm soak, shaping, sole care and lacquer. Bring open shoes.",
  },
  {
    group: "Pedicures",
    name: "Gel pedicure",
    time: 75,
    price: 92,
    detail:
      "The same foot care with a lamp-cured finish, ready for closed shoes.",
  },
  {
    group: "Nail art",
    name: "Fine lines",
    time: 85,
    price: 105,
    detail:
      "A gel manicure with fine tips or a hand-painted accent on two nails.",
  },
  {
    group: "Nail art",
    name: "Full composition",
    time: 110,
    price: 145,
    detail:
      "A gel manicure with a bespoke design across ten nails. Bring a reference.",
  },
  {
    group: "Beauty",
    name: "Brow shaping",
    time: 25,
    price: 34,
    detail:
      "A consultation on line and fullness, followed by tweezing and a trim.",
  },
  {
    group: "Beauty",
    name: "Brow shape & tint",
    time: 45,
    price: 54,
    detail:
      "Shaping followed by a custom tint. A separate patch test is required beforehand.",
  },
];
export const groups = [...new Set(services.map((x) => x.group))];

const studies = [
  [6663462, "Red lacquer on natural nails"],
  [17056221, "Cuticle care during a pedicure"],
  [35013068, "A metallic accent beside wine lacquer"],
  [13020889, "A softly defined brow"],
] as const;
export function Treatments() {
  const { id, shape, finish, link } = useSample();
  return (
    <section className="treat">
      <div className="catalog">
        <h1>Treatments</h1>
        <p>
          Illustrative prices in USD. Select a service to preview an enquiry.
          Gel removal adds 20 minutes and $15.
        </p>
        {id >= 0 && (
          <a className="saved" href={link("/colour-atelier")}>
            <Tip id={id} shape={shape} finish={finish} /> {shades[id][0]} ·{" "}
            {finishes[finish]} · {shapes[shape]} <Arrow />
          </a>
        )}
        <div className="jump">
          {groups.map((g) => (
            <a key={g} href={"#" + g.replace(" ", "-")}>
              {g} <Arrow angle={90} />
            </a>
          ))}
        </div>
      </div>
      <div className="lineup">
        {groups.map((g, n) => (
          <section key={g} className="chapter" id={g.replace(" ", "-")}>
            <figure>
              <img src={"/" + studies[n][0] + ".webp"} alt={studies[n][1]} />
            </figure>
            <div>
              <h2>{g}</h2>
              {services.map(
                (x, i) =>
                  x.group === g && (
                    <a
                      key={x.name}
                      className="service"
                      href={link("/appointments?service=" + i)}
                    >
                      <strong>{x.name}</strong>
                      <span>{x.time} min</span>
                      <b>${x.price}</b>
                      <Arrow />
                      <p>{x.detail}</p>
                    </a>
                  ),
              )}
            </div>
          </section>
        ))}
      </div>
    </section>
  );
}
export function Visit() {
  const shade = numberParam("shade", shades.length, -1);
  const [id, set] = useState(() =>
    numberParam("service", services.length, shade >= 0 ? 1 : -1),
  );
  const [remove, change] = useState(false),
    [include, carry] = useState(true);
  const [review, show] = useState<Record<string, string>>();
  const x = services[id];
  const nail = x && x.group !== "Beauty";
  const colour = nail && id > 0 && shade >= 0;
  const sample = colour
    ? [
        shades[shade][0],
        finishes[numberParam("finish", 3)],
        x.group !== "Pedicures" ? shapes[numberParam("shape", 3)] : null,
      ]
        .filter(Boolean)
        .join(" · ")
    : "";
  const total =
    x &&
    x.time +
      (remove && nail ? 20 : 0) +
      " min · $" +
      (x.price + (remove && nail ? 15 : 0)) +
      " USD";
  function focusTitle() {
    requestAnimationFrame(() => document.querySelector("h1")?.focus());
  }
  return (
    <section className="visit">
      <div className="consult">
        <h1 tabIndex={-1}>{review ? "Your enquiry" : "Appointments"}</h1>
        <p>
          <b>Portfolio demonstration only.</b> Use fictional details. Nothing is
          sent to a salon and no appointment is reserved.
        </p>
      </div>
      <aside className="slip" aria-live="polite">
        <div className="chip">
          {colour && include ? (
            <Tip
              id={shade}
              finish={numberParam("finish", 3)}
              shape={x.group === "Pedicures" ? 1 : numberParam("shape", 3)}
            />
          ) : (
            <Mark />
          )}
        </div>
        <div>
          <h2>{x?.name || "Your visit"}</h2>
          {colour && include && <p>{sample}</p>}
          {nail && remove && <p>Includes gel removal</p>}
          <strong>{total || "Choose a treatment for timing and price."}</strong>
        </div>
      </aside>
      <form
        hidden={!!review}
        autoComplete="off"
        onSubmit={(e) => {
          e.preventDefault();
          show(
            Object.fromEntries(new FormData(e.currentTarget)) as Record<
              string,
              string
            >,
          );
          focusTitle();
          window.scrollTo({ top: 0, behavior: "instant" });
        }}
      >
        <label>
          Treatment
          <select
            required
            value={id < 0 ? "" : id}
            onChange={(e) =>
              set(e.target.value === "" ? -1 : Number(e.target.value))
            }
          >
            <option value="">Select a treatment</option>
            {groups.map((g) => (
              <optgroup label={g} key={g}>
                {services.map(
                  (v, i) =>
                    v.group === g && (
                      <option key={i} value={i}>
                        {v.name} · ${v.price}
                      </option>
                    ),
                )}
              </optgroup>
            ))}
          </select>
        </label>
        {nail && (
          <label className="check">
            <input
              type="checkbox"
              checked={remove}
              onChange={(e) => change(e.target.checked)}
            />
            Remove existing gel (+20 min, $15)
          </label>
        )}
        {colour && (
          <label className="check">
            <input
              type="checkbox"
              checked={include}
              onChange={(e) => carry(e.target.checked)}
            />
            <Tip
              id={shade}
              finish={numberParam("finish", 3)}
              shape={x.group === "Pedicures" ? 1 : numberParam("shape", 3)}
            />
            {sample}
          </label>
        )}

        <div className="pair">
          <label>
            Preferred day
            <select name="day">
              {[
                "Any day",
                "Tuesday",
                "Wednesday",
                "Thursday",
                "Friday",
                "Saturday",
              ].map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </label>
          <label>
            Time of day
            <select name="time">
              {["Any time", "Morning", "Afternoon", "Evening"].map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </label>
        </div>
        <label>
          Preferences (optional)
          <textarea
            name="notes"
            rows={2}
            maxLength={500}
            placeholder="Shape, shade or design ideas"
          />
        </label>
        <div className="pair">
          <label>
            Demo name
            <input
              name="visitor"
              placeholder="Alex Lee"
              required
              maxLength={60}
              pattern=".*\S.*"
            />
          </label>
          <label>
            Demo email
            <input
              type="email"
              name="email"
              placeholder="alex@example.com"
              required
              maxLength={120}
            />
          </label>
        </div>
        {x && (
          <p className="due">
            {x.name} · {total}
          </p>
        )}
        <button className="action">
          Preview enquiry <Arrow />
        </button>
      </form>
      {review && (
        <article>
          <h2>Visit preferences</h2>
          <p>
            {review.day} · {review.time}
          </p>
          <p>{review.notes}</p>
          <p>
            {review.visitor}
            <br />
            {review.email}
          </p>
          <p>Preview complete. No booking was made.</p>
          <button
            className="action"
            onClick={() => {
              window.scrollTo({ top: 0, behavior: "instant" });
              show(undefined);
              focusTitle();
            }}
          >
            Edit details
          </button>{" "}
          <a className="textlink" href="/appointments">
            Start over <Arrow />
          </a>
        </article>
      )}
    </section>
  );
}
