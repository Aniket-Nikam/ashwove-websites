import { studio, hours, startRange } from "./hours";
import { useState, useRef } from "react";
import { Arrow } from "./controls";
import { Mark } from "./Pigment";
import { Tip, useSample } from "./Atelier";
import {
  areas,
  services,
  groups,
  removal,
  shades,
  finishes,
  shapes,
  type Area,
} from "./catalog";
import {
  writePlan,
  planLink,
  addService,
  removeService,
  estimate,
  withLook,
  type Plan,
  type Look,
} from "./plan";
const studies = [
  [6663462, "Red lacquer on natural nails"],
  [17056221, "Cuticle care during a pedicure"],
  [35013068, "A metallic accent beside wine lacquer"],
  [13020889, "A softly defined brow"],
] as const;
export function Treatments({ returning }: { returning: boolean }) {
  const { plan, id, shape, finish, link } = useSample();
  function swap(i: number) {
    const other = plan.ids.find((n) => services[n].area === services[i].area);
    return other !== undefined && other !== i
      ? "Replaces " + services[other].name
      : "";
  }
  return (
    <section className="treat">
      <div className="catalog">
        <h1>Treatments</h1>
        <p>
          Choose one service per area. Nail art includes a gel manicure. Gel
          removal adds ${removal.price} and {removal.time} minutes per area.
          Prices are illustrative, in USD.
        </p>
        {plan.ids.length ? (
          <a className="saved" href={link("/appointments")}>
            View appointment ({plan.ids.length}) <Arrow />
          </a>
        ) : (
          id >= 0 && (
            <a className="saved" href={link("/colour-atelier")}>
              <Tip id={id} shape={shape} finish={finish} /> {shades[id][0]} ·{" "}
              {finishes[finish]} · {shapes[shape]} <Arrow />
            </a>
          )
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
                        (plan.ids.includes(i)
                          ? "Return to appointment for "
                          : "Plan an appointment for ") +
                        x.name +
                        ", " +
                        x.time +
                        " minutes, $" +
                        x.price +
                        ". " +
                        x.detail +
                        " " +
                        swap(i)
                      }
                      href={planLink("/appointments", addService(plan, i))}
                    >
                      <strong>{x.name}</strong>
                      <span>{x.time} min</span>
                      <b>${x.price}</b>
                      <em>
                        {plan.ids.includes(i) ? "Selected" : null} <Arrow />
                      </em>
                      <p>
                        {x.detail}
                        {swap(i) && <strong className="swap">{swap(i)}</strong>}
                      </p>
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
  const { plan, link } = useSample();
  const { lines, total, minutes } = estimate(plan);
  const active =
    lines.find((l) => l.area === plan.focus && l.look) ??
    lines.find((l) => l.look);
  const reset = useRef<HTMLDialogElement>(null);
  const range = startRange(draft.time, minutes);
  const [notice, tell] = useState("");
  const available = (area: Area) => !lines.some((l) => l.area === area);
  const editLook = (area: Area) =>
    planLink("/colour-atelier", { ...plan, focus: area });
  function options(area?: Area) {
    return groups.map((g) => {
      const choices = services.flatMap((item, i) =>
        item.group === g && (area ? item.area === area : available(item.area))
          ? [
              <option key={i} value={i}>
                {item.name} · ${item.price}
              </option>,
            ]
          : [],
      );
      return choices.length ? (
        <optgroup label={g} key={g}>
          {choices}
        </optgroup>
      ) : null;
    });
  }
  function commit(next: Plan, message = "") {
    writePlan(next);
    tell(message);
  }
  const [review, show] = useState(false);
  const [checked, validate] = useState(false);
  const fields = useRef<HTMLFormElement>(null);
  const errors = {
    time: range
      ? ""
      : "Choose an earlier start. Your visit needs to finish by 8 pm.",
    service: !lines.length ? "Choose a treatment to preview your visit." : "",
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
  function toggle(next: boolean) {
    show(next);
    window.scrollTo({ top: 0, behavior: "instant" });
    requestAnimationFrame(() =>
      document.querySelector("h1")?.focus({ preventScroll: true }),
    );
  }

  function tip(look: Look, area: Area) {
    return (
      <Tip
        id={look.id}
        finish={look.finish}
        shape={areas[area].shape ? look.shape : 1}
      />
    );
  }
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
            <legend>Treatments *</legend>
            <a className="compare-menu textlink" href={link("/treatments")}>
              Compare treatments <Arrow />
            </a>
            {lines.map(({ area, id, item, extra, look }) => {
              const label = areas[area].label;
              const source = lines.find((l) => l.area !== area && l.look);
              const saved =
                plan.looks[area] ??
                (lines.every((l) => !l.item.polish) && id === lines[0].id
                  ? (plan.looks.studio ??
                    Object.values(plan.looks).find(Boolean))
                  : undefined);
              return (
                <div className="treatment-line" key={area}>
                  <div className="line-head">
                    <select
                      name="service"
                      aria-label={label + " treatment"}
                      value={id}
                      onChange={(e) => {
                        const next = Number(e.target.value);
                        commit(
                          addService(plan, next),
                          services[next].name + " replaced " + item.name + ".",
                        );
                      }}
                    >
                      {options(area)}
                    </select>
                    <button
                      type="button"
                      className="drop"
                      aria-label={"Remove " + item.name}
                      onClick={() => {
                        commit(
                          removeService(plan, area),
                          item.name + " removed.",
                        );
                        requestAnimationFrame(() =>
                          fields.current
                            ?.querySelector<HTMLSelectElement>(".add-service")
                            ?.focus(),
                        );
                      }}
                    >
                      ×
                    </button>
                  </div>
                  {areas[area].removal && (
                    <label className="check">
                      <input
                        type="checkbox"
                        aria-label={
                          "Remove existing gel on " + label.toLowerCase()
                        }
                        checked={extra}
                        onChange={() =>
                          commit({
                            ...plan,
                            gel: extra
                              ? plan.gel.filter((a) => a !== area)
                              : [...plan.gel, area],
                          })
                        }
                      />
                      Remove existing gel{" "}
                      <span>
                        +{removal.time} min · ${removal.price}
                      </span>
                    </label>
                  )}
                  {item.polish ? (
                    <div className="preference">
                      <a
                        className="textlink"
                        aria-label={
                          (look
                            ? "Edit " + shades[look.id][0]
                            : "Choose a colour") +
                          " for " +
                          label.toLowerCase()
                        }
                        href={editLook(area)}
                      >
                        {look && (
                          <span
                            className={
                              active?.area === area ? "mini-tip" : "other-tip"
                            }
                          >
                            {tip(look, area)}
                          </span>
                        )}
                        {look
                          ? "Edit " + shades[look.id][0]
                          : "Choose a colour"}{" "}
                        <Arrow />
                      </a>
                      {source?.look &&
                        (source.look.id !== look?.id ||
                          source.look.finish !== look.finish) && (
                          <button
                            type="button"
                            className="textlink"
                            onClick={() =>
                              commit(
                                withLook(plan, area, {
                                  ...source.look!,
                                  shape: look?.shape ?? 0,
                                }),
                              )
                            }
                          >
                            Match {areas[source.area].label.toLowerCase()}
                          </button>
                        )}
                      {look && (
                        <button
                          type="button"
                          className="remove"
                          aria-label={"Remove look for " + label.toLowerCase()}
                          onClick={() => commit(withLook(plan, area))}
                        >
                          Remove look
                        </button>
                      )}
                    </div>
                  ) : (
                    saved && (
                      <p className="hint">
                        {shades[saved.id][0]} is saved separately. This
                        treatment has no polish.
                      </p>
                    )
                  )}
                </div>
              );
            })}
            {services.some((s) => available(s.area)) && (
              <select
                className="add-service"
                aria-label={
                  lines.length ? "Add another treatment" : "Choose a treatment"
                }
                name={lines.length ? "add-service" : "service"}
                {...(!lines.length ? validation("service") : {})}
                value=""
                onChange={(e) => {
                  const id = Number(e.target.value);
                  commit(addService(plan, id));
                  requestAnimationFrame(() =>
                    fields.current
                      ?.querySelectorAll<HTMLSelectElement>(
                        'select[name="service"]',
                      )
                      [lines.length]?.focus(),
                  );
                }}
              >
                <option value="" disabled>
                  {lines.length
                    ? "+ Add another treatment"
                    : "Choose a treatment"}
                </option>
                {options()}
              </select>
            )}
            {feedback("service")}
            <span className={notice ? "hint" : "sr"} role="status">
              {notice}
            </span>
            {lines.length > 0 && (
              <output className="quick-estimate">
                <span>{minutes} min</span>
                <b>Estimated total · ${total} USD</b>
              </output>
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
                Preferred start
                <select
                  name="time"
                  aria-invalid={!range}
                  aria-describedby={!range ? "time-error" : undefined}
                  value={draft.time}
                  onChange={(e) => change({ time: e.target.value })}
                >
                  <option>Any time</option>
                  {studio.windows.map((w) => (
                    <option
                      disabled={!startRange(w.name, minutes)}
                      key={w.name}
                      value={w.name}
                    >
                      {w.name} · {startRange(w.name, minutes) || "Too late"}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            {!range && (
              <small className="error" role="alert" id="time-error">
                {errors.time}
              </small>
            )}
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
          <div className="chip">
            {active?.look ? tip(active.look, active.area) : <Mark />}
          </div>
          <div>
            <h2>Your visit</h2>
            <p>
              {lines.length
                ? minutes +
                  " min" +
                  (lines.length > 1 ? " · sequential estimate" : "")
                : "Select a treatment for an estimate."}
            </p>
          </div>
        </div>
        <dl>
          {lines.map(({ area, item, extra, look }) => (
            <div className="summary-line" key={area}>
              <dt>
                {item.name}
                <span>{item.time} min</span>
                {look && (
                  <span>
                    {[
                      shades[look.id][0],
                      finishes[look.finish],
                      areas[area].shape ? shapes[look.shape] : "",
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                )}
              </dt>
              <dd>${item.price}</dd>
              {extra && (
                <>
                  <dt>
                    {removal.name} · {removal.time} min
                  </dt>
                  <dd>+${removal.price}</dd>
                </>
              )}
            </div>
          ))}
          <div>
            <dt>Preferred start</dt>
            <dd>
              {draft.day} · {range ? draft.time : "Choose earlier"}
              <span className="time-range">{range}</span>
            </dd>
          </div>
          {lines.length > 0 && (
            <div className="estimate">
              <dt>Estimated total</dt>
              <dd>${total} USD</dd>
            </div>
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
            <a className="textlink" href={link("/treatments")}>
              Change treatments <Arrow />
            </a>
            {lines
              .filter((l) => l.item.polish)
              .map((l) => (
                <a className="textlink" key={l.area} href={editLook(l.area)}>
                  Edit colour for {areas[l.area].label.toLowerCase()} <Arrow />
                </a>
              ))}
          </div>
          <dialog
            ref={reset}
            aria-labelledby="clear-title"
            aria-describedby="clear-detail"
          >
            <h2 id="clear-title">Clear this enquiry?</h2>
            <p id="clear-detail">
              Starting over clears your treatments, saved looks, preferences and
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
                tell("");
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
