import { useState, useRef } from "react";
export const packages = [
  [
    "Homepage refresh",
    "$299",
    "Give visitors a clearer path to an enquiry. Redesign one existing homepage, agree which shared elements may change and check the other pages they affect.",
  ],
  [
    "Starter",
    "$599",
    "Introduce the business and make it easy to get in touch. Up to four pages with responsive navigation, a standard enquiry form, booking links, basic search setup, speed work, testing and one agreed deployment. Editing tools are separate unless specified.",
  ],
  [
    "Professional",
    "$999",
    "Keep your own content current. Up to eight pages with the relevant Starter features, an editable content system, agreed custom interactions and a supported standard booking integration. Includes search visibility preservation, a basic keyword and competitor review and, if authorised, conversion tracking.",
  ],
  [
    "Advanced",
    "From $1,299",
    "Connect a more involved customer journey across up to twelve pages. Builds on Professional with individually scoped interactions, content or API connections, deeper search research, integration notes and a tested launch and rollback plan.",
  ],
  [
    "Optional care",
    "$59 / month",
    "For one site, up to 30 minutes total per month for agreed checks and small edits. Updates, backup and security checks depend on the setup and time available. Unused time expires each month. No emergency response guarantee.",
  ],
];
export function Services() {
  return (
    <section id="services">
      <h2>Services</h2>
      <div className="lead">
        <p>
          New websites, redesigns and focused repairs. Start with the thing your
          visitors need to do, from finding a service to arranging a visit.
        </p>
        <p>
          Indicative launch prices in US dollars. Your written quote confirms
          what’s included and the final cost.
        </p>
      </div>
      {packages.map(([name, price, description], i) => (
        <details name="scope" key={name}>
          <summary>
            {name}
            <span>{price}</span>
            <i />
          </summary>
          <div>
            <p>{description}</p>
            <a href={"/enquiry?scope=" + i}>Prepare a brief ↗</a>
          </div>
        </details>
      ))}
      <details>
        <summary>
          What counts as a page?
          <i />
        </summary>
        <div>
          <p>
            One individually designed public URL counts as one page. We count
            templates, content entries, archives, languages and migration
            separately. We plan to preserve existing URLs, including those
            outside the redesign.
          </p>
          <p>
            Store rebuilds, platform moves, custom databases, login systems,
            complex integrations and private school records require a separate
            feasibility review, approval and price. You own and pay for your
            domain, hosting, licences and provider accounts.
          </p>
        </div>
      </details>
    </section>
  );
}
export function Studio() {
  return (
    <section id="studio">
      <h2>Studio</h2>
      <div className="statement">
        Ashwove is an independent web studio based in India. You work directly
        with the founder, from the first conversation to handover.
      </div>
      <div className="route">
        <svg viewBox="0 0 400 400" aria-hidden="true">
          <path
            d="M-40 350C460 -220 490 405 186 219S176 -60 288 194S-50 464 70 225S440 98 455 40"
            pathLength="1"
          />
        </svg>
        <div>
          <h3>How a project works</h3>
          <p>
            First we look at what customers need, what already works and where
            they get stuck. We agree on pages, features and costs in writing.
            Timing depends on the work, content and access.
          </p>
          <p>
            We test the visual direction on a real page, then build out the
            journey. The usual scope includes two rounds of consolidated
            feedback.
          </p>
          <p>
            Before launch we check mobile layouts, keyboard use, forms and
            existing links. After handover, fixes for anything that misses the
            agreed acceptance criteria have a 14-day window and don’t use a
            revision round.
          </p>
        </div>
      </div>
    </section>
  );
}
export function Privacy() {
  return (
    <section className="plain">
      <h1>Privacy & contact</h1>
      <h3>Local preview</h3>
      <p>
        This preview uses no analytics or advertising cookies. Fonts and artwork
        load from this site. Your browser requests pages and assets from the
        local server.
      </p>
      <h3>Your brief</h3>
      <p>
        The form keeps your entries in this page’s memory. It has no connected
        inbox. Reloading clears the app’s draft. Your browser may separately
        retain autofill data. If you download a copy, it stays on your device
        until you delete it. Use fictional details for testing.
      </p>
      <h3>Contact Ashwove</h3>
      <p>
        Ashwove Studio is run by an independent founder in India. Direct contact
        and privacy requests will be available once a verified contact channel
        is connected. You can prepare a project brief locally now.
      </p>
      <a className="cta" href="/enquiry">
        Prepare a brief ↗
      </a>
    </section>
  );
}
const fields = [
  "Business type",
  "Website",
  "Goal",
  "Services",
  "Budget",
  "Timeframe",
  "Name",
  "Email",
];
export function Brief() {
  const [draft, save] = useState(""),
    result = useRef<HTMLDivElement>(null);
  const scope = new URLSearchParams(location.search).get("scope");
  return (
    <section className="brief">
      <h1>Start a project</h1>
      <svg className="tie" aria-hidden="true" viewBox="0 0 820 95">
        <path
          pathLength="1"
          d="M-20 64 C160 104 295 0 388 38 S490 88 501 48 C511 7 468 -6 417 43 S328 85 328 40 S366 8 400 40 S580 99 840 28"
        />
      </svg>
      <p>
        Prepare a brief to keep or share later. This local preview doesn’t send
        anything. Please use fictional details. Only your goal, name and email
        are required.
      </p>
      <form
        hidden={!!draft}
        onInput={(e) => {
          const data = new FormData(e.currentTarget);
          const filled = fields.filter((key) =>
            String(data.get(key) ?? "").trim(),
          ).length;
          e.currentTarget.parentElement?.style.setProperty(
            "--written",
            String(0.75 - (filled * 0.75) / fields.length),
          );
        }}
        onSubmit={(e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          save(
            fields
              .map(
                (k) => k + "\n" + (form.getAll(k).join(", ").trim() || "Open"),
              )
              .join("\n\n"),
          );
          requestAnimationFrame(() => result.current?.focus());
        }}
      >
        <fieldset>
          <legend>What are we working on?</legend>
          {["New website", "Existing website", "Still deciding"].map((s) => (
            <label key={s}>
              <input type="radio" name="Website" value={s} />
              <span>{s}</span>
            </label>
          ))}
        </fieldset>
        <label>
          Business type
          <input
            name="Business type"
            maxLength={120}
            placeholder="e.g. Independent bakery"
          />
        </label>
        <label>
          What should visitors be able to do? *
          <textarea
            name="Goal"
            required
            maxLength={2000}
            rows={3}
            onInput={(e) =>
              e.currentTarget.setCustomValidity(
                e.currentTarget.value.trim()
                  ? ""
                  : "Please describe your goal.",
              )
            }
            placeholder="Tell us what you’d like to change."
          />
        </label>
        <fieldset>
          <legend>Services of interest</legend>
          {[...packages.map((p) => p[0]), "Repairs", "Help me choose"].map(
            (s, i) => (
              <label key={s}>
                <input
                  type="checkbox"
                  name="Services"
                  value={s}
                  defaultChecked={scope === String(i)}
                />
                <span>{s}</span>
              </label>
            ),
          )}
        </fieldset>
        <div className="pair">
          {["Budget", "Timeframe", "Name", "Email"].map((s, i) => (
            <label key={s}>
              {
                [
                  "Indicative budget",
                  "Preferred timeframe",
                  "Your name *",
                  "Email *",
                ][i]
              }
              <input
                type={i === 3 ? "email" : "text"}
                pattern={i === 2 ? ".*\\S.*" : i === 3 ? ".+@.+\\..+" : undefined}
                required={i > 1}
                name={s}
                maxLength={180}
                autoComplete={i === 2 ? "name" : i === 3 ? "email" : "off"}
                placeholder={
                  [
                    "Amount and currency",
                    "Date or flexible",
                    "Alex",
                    "alex@example.com",
                  ][i]
                }
              />
            </label>
          ))}
        </div>
        <button className="cta">
          Review brief <span>↗</span>
        </button>{" "}
        <a href="/privacy" target="_blank" rel="noopener">
          Privacy ↗
        </a>
      </form>
      <div className="receipt" hidden={!draft} tabIndex={-1} ref={result}>
        <h2>Brief ready</h2>
        <p>
          Nothing has been sent. Download your copy before leaving this page.
        </p>
        <pre>{draft}</pre>
        <a
          className="cta"
          download="Ashwove-brief.txt"
          href={"data:text/plain;charset=utf-8," + encodeURIComponent(draft)}
        >
          Download copy ↓
        </a>
        <button
          onClick={() => {
            save("");
            requestAnimationFrame(() =>
              document.querySelector("input")?.focus(),
            );
          }}
        >
          Edit brief
        </button>
      </div>
    </section>
  );
}
