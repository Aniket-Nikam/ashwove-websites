import { studio, hours } from "./hours";
import { useRef, useState } from "react";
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
export function Treatments({ returning }: { returning: boolean }) {
  const selected = numberParam("service", services.length, -1);
  const { id, shape, finish, link } = useSample();
  return (
    <section className="treat">
      <div className="catalog">
        <h1>Treatments</h1>
        <p>
          Select a service to open the appointment form. Prices are
          illustrative, in USD. Gel removal adds 20 minutes and $15 to nail
          services.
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
                      aria-label={
                        (i === selected && returning
                          ? "Return to appointment for "
                          : "Plan an appointment for ") +
                        x.name +
                        ", " +
                        x.time +
                        " minutes, $" +
                        x.price +
                        ". " +
                        x.detail
                      }
                      href={link("/appointments?service=" + i)}
                    >
                      <strong>{x.name}</strong>
                      <span>{x.time} min</span>
                      <b>${x.price}</b>
                      <em>
                        {i === selected && returning ? "Selected" : null}{" "}
                        <Arrow />
                      </em>
                      <p>{x.detail}</p>
                    </a>
                  ),
              )}
            </div>
          </section>
        ))}
      </div>
      <div className="end-links">
        <a className="textlink" href={link("/colour-atelier")}>
          {id >= 0 ? "Edit your look" : "Explore nail colours"} <Arrow />
        </a>
        <a className="action" href={link("/appointments")}>
          {returning ? "Return to appointment" : "Plan an appointment"}{" "}
          <Arrow />
        </a>
      </div>
    </section>
  );
}
export const emptyDraft = {
  remove: false,
  day: "Any day",
  time: "Any time",
  visitor: "",
  email: "",
  notes: "",
};
type Draft = typeof emptyDraft;
export function Visit({
  draft,
  update,
}: {
  draft: Draft;
  update: (draft: Draft) => void;
}) {
  const { id: shade, shape, finish, link } = useSample();
  const id = numberParam("service", services.length, shade >= 0 ? 1 : -1);
  const x = services[id];
  const nail = x && x.group !== "Beauty";
  const colour = nail && id > 0;
  const toes = x?.group === "Pedicures";
  const showTip = colour && shade >= 0;
  const extra = nail && draft.remove;
  const total = x ? x.price + (extra ? 15 : 0) : 0;
  const minutes = x ? x.time + (extra ? 20 : 0) : 0;
  const reset = useRef<HTMLDialogElement>(null);
  const period = studio.windows.find((w) => w.name === draft.time);
  const range = period
    ? period.start + "–" + period.end
    : studio.windows[0].start + "–" + studio.windows.at(-1)!.end;
  const [review, show] = useState(false);
  const [checked, validate] = useState(false);
  const fields = useRef<HTMLFormElement>(null);
  const errors = {
    service: !x ? "Choose a treatment to preview your visit." : "",
    visitor: !draft.visitor.trim() ? "Enter a fictional name." : "",
    email: !draft.email.trim()
      ? "Enter a demo email."
      : !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(draft.email.trim())
        ? "Use an address like alex@example.com."
        : "",
  };
  function feedback(name: keyof typeof errors) {
    return checked && errors[name] ? (
      <small className="error" id={name + "-error"}>
        {errors[name]}
      </small>
    ) : null;
  }
  function validation(name: keyof typeof errors) {
    const invalid = checked && !!errors[name];
    return {
      required: true,
      "aria-invalid": invalid,
      "aria-describedby": invalid ? name + "-error" : undefined,
    };
  }
  function change(patch: Partial<Draft>) {
    update({ ...draft, ...patch });
  }
  function editQuery(key: "service" | "shade", value: string) {
    const q = new URLSearchParams(location.search);
    if (key === "shade") {
      if (x) q.set("service", String(id));
      for (const k of ["shade", "finish", "shape"]) q.delete(k);
    } else q.set(key, value);
    history.replaceState(
      history.state,
      "",
      location.pathname + (q.size ? "?" + q : ""),
    );
    dispatchEvent(new Event("sample"));
  }
  function toggle(next: boolean) {
    show(next);
    window.scrollTo({ top: 0, behavior: "instant" });
    requestAnimationFrame(() =>
      document.querySelector("h1")?.focus({ preventScroll: true }),
    );
  }
  const tip = showTip ? (
    <Tip id={shade} finish={finish} shape={toes ? 1 : shape} />
  ) : (
    <Mark />
  );
  const sample = showTip
    ? [
        shades[shade][0],
        finishes[finish],
        ...(toes ? [] : [shapes[shape]]),
      ].join(" · ")
    : "";
  const currentService = id >= 0 ? "?service=" + id : "";
  return (
    <section className={"visit" + (review ? " reviewing" : "")}>
      <div className="consult">
        <h1 tabIndex={-1}>{review ? "Your enquiry" : "Appointments"}</h1>
        <p>
          <b>Portfolio demonstration only.</b>{" "}
          {review
            ? "This is a preview. Nothing was sent and no appointment was booked."
            : "Use fictional details. Nothing is sent or reserved."}
        </p>
      </div>
      {!review && (
        <form
          id="plan"
          ref={fields}
          autoComplete="off"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            validate(true);
            if (Object.values(errors).some(Boolean)) {
              requestAnimationFrame(() =>
                fields.current
                  ?.querySelector<HTMLElement>("[aria-invalid=true]")
                  ?.focus(),
              );
              return;
            }
            toggle(true);
          }}
        >
          <fieldset>
            <legend>Your treatment *</legend>
            <a
              className="compare-menu textlink"
              href={
                link("/treatments") + (x ? "#" + x.group.replace(" ", "-") : "")
              }
            >
              Compare treatments <Arrow />
            </a>
            <label>
              <span className="sr">Treatment (required)</span>
              <select
                name="service"
                {...validation("service")}
                value={x ? id : ""}
                onChange={(e) => editQuery("service", e.target.value)}
              >
                <option value="" disabled>
                  Choose a treatment
                </option>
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
              {feedback("service")}
            </label>
            {x && (
              <output className="quick-estimate">
                <span>{minutes} min</span>
                <b>Estimated total · ${total} USD</b>
              </output>
            )}
            {nail && (
              <label className="check">
                <input
                  type="checkbox"
                  checked={draft.remove}
                  onChange={(e) => change({ remove: e.target.checked })}
                />
                Remove existing gel <span>+20 min · $15</span>
              </label>
            )}
            {(colour || shade >= 0) && (
              <div className="preference">
                {showTip && <span className="mini-tip">{tip}</span>}
                <a
                  className="textlink"
                  href={link("/colour-atelier" + currentService)}
                >
                  {!colour
                    ? "Edit saved look"
                    : showTip
                      ? "Edit " + shades[shade][0]
                      : "Choose a colour (optional)"}{" "}
                  <Arrow />
                </a>
                {shade >= 0 && (
                  <button
                    type="button"
                    className="remove"
                    onClick={() => editQuery("shade", "")}
                  >
                    Remove look
                  </button>
                )}
              </div>
            )}
            {x && (!colour || (toes && showTip)) && (
              <p className="hint">
                {!nail
                  ? "Brow treatments don’t include nail preferences or gel removal."
                  : !colour
                    ? "A bare manicure includes shaping and buffing without polish."
                    : "Pedicures use your shade and finish only."}{" "}
                {shade >= 0 &&
                  (!colour
                    ? "Your look is saved separately."
                    : "Your nail shape is saved for manicures.")}
              </p>
            )}
          </fieldset>
          <fieldset>
            <legend>When suits you?</legend>
            <p className="hint">Studio hours · {hours}</p>
            <div className="pair">
              <label>
                Preferred day
                <select
                  name="day"
                  value={draft.day}
                  onChange={(e) => change({ day: e.target.value })}
                >
                  {["Any day", ...studio.days].map((d) => (
                    <option key={d}>{d}</option>
                  ))}
                </select>
              </label>
              <label>
                Preferred time
                <select
                  name="time"
                  value={draft.time}
                  onChange={(e) => change({ time: e.target.value })}
                >
                  <option>Any time</option>
                  {studio.windows.map((w) => (
                    <option key={w.name} value={w.name}>
                      {w.name} · {w.start}–{w.end}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <label>
              Preferences (optional)
              <textarea
                name="notes"
                value={draft.notes}
                onChange={(e) => change({ notes: e.target.value })}
                rows={2}
                maxLength={500}
                placeholder="Design ideas or anything we should know"
              />
            </label>
          </fieldset>
          <fieldset>
            <legend>Demo contact</legend>
            <div className="pair">
              {(["visitor", "email"] as const).map((k) => (
                <label key={k}>
                  {k === "visitor" ? "Demo name *" : "Demo email *"}
                  <input
                    type={k === "visitor" ? "text" : "email"}
                    name={k}
                    {...validation(k)}
                    value={draft[k]}
                    maxLength={k === "visitor" ? 60 : 120}
                    onChange={(e) => change({ [k]: e.target.value })}
                    placeholder={
                      k === "visitor" ? "Alex Lee" : "alex@example.com"
                    }
                  />
                  {feedback(k)}
                </label>
              ))}
            </div>
            <p className="hint">* Required · Use a fictional name and email.</p>
          </fieldset>
        </form>
      )}
      <aside
        className="slip"
        aria-live="polite"
        aria-atomic="true"
        aria-label="Appointment summary"
      >
        <div className="summary-head">
          <div className="chip">{tip}</div>
          <div>
            <h2>{x?.name || "Your visit"}</h2>
            <p>
              {sample ||
                (colour
                  ? "Colour undecided"
                  : !x
                    ? "Select a treatment for an estimate."
                    : x.group)}
            </p>
          </div>
        </div>
        <dl>
          <div>
            <dt>Day &amp; time</dt>
            <dd>
              {draft.day} · {draft.time}
              <span className="time-range">{range}</span>
            </dd>
          </div>
          {x && (
            <>
              <div>
                <dt>Duration</dt>
                <dd>{minutes} min</dd>
              </div>
              <div>
                <dt>Base price</dt>
                <dd>${x.price}</dd>
              </div>
              {extra && (
                <div>
                  <dt>Gel removal · 20 min</dt>
                  <dd>+$15</dd>
                </div>
              )}
              <div className="estimate">
                <dt>Estimated total</dt>
                <dd>${total} USD</dd>
              </div>
            </>
          )}
        </dl>
        <small>Illustrative pricing only.</small>
      </aside>
      {review ? (
        <article>
          <div className="details">
            <h2>Contact details</h2>
            <p>
              {draft.visitor.trim()}
              <br />
              {draft.email.trim()}
            </p>
            {draft.notes.trim() && (
              <>
                <h2>Preferences</h2>
                <p>{draft.notes.trim()}</p>
              </>
            )}
          </div>
          <div className="review-actions">
            <button className="action" onClick={() => toggle(false)}>
              <Arrow angle={180} /> Edit enquiry
            </button>
            <button
              className="textlink"
              onClick={() => reset.current?.showModal()}
            >
              Start over
            </button>
          </div>
          <div className="review-links">
            <a
              className="textlink"
              href={link("/treatments") + "#" + x.group.replace(" ", "-")}
            >
              Change treatment <Arrow />
            </a>
            {colour && (
              <a
                className="textlink"
                href={link("/colour-atelier" + currentService)}
              >
                {sample ? "Edit look" : "Explore colours"} <Arrow />
              </a>
            )}
          </div>
          <dialog
            ref={reset}
            aria-labelledby="clear-title"
            aria-describedby="clear-detail"
          >
            <h2 id="clear-title">Clear this enquiry?</h2>
            <p id="clear-detail">
              Starting over clears your treatment, saved look, preferences and
              demo contact details.
            </p>
            <button className="action" onClick={() => reset.current?.close()}>
              Keep enquiry
            </button>
            <button
              className="textlink"
              onClick={() => {
                reset.current?.close();
                history.replaceState({}, "", "/appointments");
                dispatchEvent(new Event("sample"));
                update(emptyDraft);
                validate(false);
                toggle(false);
              }}
            >
              Clear enquiry
            </button>
          </dialog>
        </article>
      ) : (
        <button type="submit" form="plan" className="action preview">
          Preview enquiry <Arrow />
        </button>
      )}
    </section>
  );
}
