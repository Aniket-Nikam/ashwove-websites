import { Thread } from "./thread";
import { projects } from "./projects";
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
function anchorSummary(e: React.MouseEvent<HTMLElement>) {
  const summary = e.currentTarget;
  requestAnimationFrame(() => {
    if (!summary.parentElement?.hasAttribute("open")) return;
    const { top, bottom } = summary.getBoundingClientRect();
    if (top < 72 || bottom > innerHeight - 100) scrollBy(0, top - 76);
  });
}
export function Services() {
  return (
    <section id="services">
      <h2>
        Services
        <Thread />
      </h2>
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
          <summary onClick={anchorSummary}>
            {name}
            <span>{price}</span>
            <i />
          </summary>
          <div>
            <p>
              <strong>
                {description.slice(0, description.indexOf(".") + 1)}
              </strong>
              {description.slice(description.indexOf(".") + 1)}
            </p>
            {i < 4 && (
              <p>
                Two consolidated revision rounds are standard. Fixes for missed
                acceptance criteria are separate, with a 14-day correction
                window unless the signed agreement says otherwise.
              </p>
            )}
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
      <h2>
        Studio
        <Thread />
      </h2>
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
      <h3>Review version</h3>
      <p>
        This preview uses no analytics or advertising cookies. Fonts and artwork
        load from this site. Remote review traffic passes through ngrok to the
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
const extras = [
  "Booking integration",
  "Editable content",
  "Custom interactions",
  "Performance improvements",
  "Optional care",
];
const primary = [
  ...packages.slice(0, 4).map((p) => p[0]),
  "Repairs",
  "Help me choose",
];
const choices = ["New website", "Existing website", "Still deciding"];
export function Brief() {
  const search = new URLSearchParams(location.search);
  const scope = search.get("scope");
  const selected = projects.find((p) => p.slug === search.get("ref"));
  const [site, setSite] = useState(scope === "0" ? "Existing website" : "");
  const [main, setMain] = useState(
    scope !== null && /^[0-3]$/.test(scope) ? primary[+scope] : "",
  );
  const [draft, save] = useState<Record<string, string> | null>(null);
  const result = useRef<HTMLDivElement>(null);
  const conflict =
    site === "New website" && ["Homepage refresh", "Repairs"].includes(main);
  const goal =
    main === "Repairs"
      ? "What needs fixing? *"
      : "What should visitors be able to do? *";
  const entries = Object.entries(draft || {});
  const download = entries.map(([k, v]) => k + "\n" + v).join("\n\n");
  return (
    <section className="brief">
      <h1>Start a project</h1>
      <svg className="tie" aria-hidden="true" viewBox="0 0 820 95">
        <path
          pathLength="1"
          d="M-20 64 C160 104 295 0 388 38 S490 88 501 48 C511 7 468 -6 417 43 S328 85 328 40 S366 8 400 40 S580 99 840 28"
        />
      </svg>
      {!draft && (
        <p>
          Prepare a brief to download. Nothing is sent to Ashwove. Please use
          fictional details. Only your goal, name and email are required.
        </p>
      )}
      <form
        hidden={!!draft}
        onInput={(e) => {
          const data = new FormData(e.currentTarget);
          const filled = [...new Set(data.keys())].filter((k) =>
            String(data.get(k)).trim(),
          ).length;
          e.currentTarget.parentElement?.style.setProperty(
            "--written",
            String(Math.max(0, 0.75 - filled * 0.075)),
          );
        }}
        onSubmit={(e) => {
          e.preventDefault();
          if (conflict) {
            e.currentTarget
              .querySelector<HTMLInputElement>("[name=Package]:checked")
              ?.focus();
            return;
          }
          const data = new FormData(e.currentTarget);
          const record: Record<string, string> = {};
          for (const key of new Set(data.keys())) {
            const value = data.getAll(key).join(", ").trim();
            if (value) record[key] = value;
          }
          save(record);
          requestAnimationFrame(() => {
            result.current?.focus({ preventScroll: true });
            result.current?.scrollIntoView({ block: "start" });
          });
        }}
      >
        <fieldset>
          <legend>What are we working on?</legend>
          {choices.map((s) => (
            <label key={s}>
              <input
                type="radio"
                name="Website"
                value={s}
                checked={site === s}
                onChange={() => setSite(s)}
              />
              <span>{s}</span>
            </label>
          ))}
        </fieldset>
        <label hidden={site !== "Existing website"}>
          Existing website URL
          <input
            type="url"
            disabled={site !== "Existing website"}
            name="URL"
            onInput={(e) => {
              const input = e.currentTarget;
              let message = "";
              if (input.value) {
                try {
                  const url = new URL(input.value);
                  if (
                    !["https:", "http:"].includes(url.protocol) ||
                    url.username ||
                    url.password
                  )
                    message =
                      "Use a public web address without a username or password.";
                } catch {
                  message =
                    "Include https:// or http:// in your website address.";
                }
              }
              input.setCustomValidity(message);
            }}
            maxLength={500}
            placeholder="https://example.com"
            title="Include https:// or http:// in your website address."
          />
        </label>
        <label>
          Business type
          <input
            name="Business type"
            maxLength={120}
            placeholder="e.g. Independent bakery"
          />
        </label>
        <fieldset aria-describedby="scope-note">
          <legend>Primary service</legend>
          {primary.map((s) => (
            <label key={s}>
              <input
                type="radio"
                name="Package"
                value={s}
                checked={main === s}
                onChange={() => setMain(s)}
                aria-invalid={conflict && main === s}
              />
              <span>{s}</span>
            </label>
          ))}
          <p
            id="scope-note"
            aria-live="polite"
            className={conflict ? "problem" : ""}
          >
            {conflict
              ? "For a new website, choose Starter, Professional, Advanced or Help me choose."
              : main === "Help me choose"
                ? "We’ll use your goal and budget to suggest a scope."
                : "Choose one, or leave this open for care alone."}
          </p>
        </fieldset>
        <label>
          {goal}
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
          <legend>Also interested in</legend>
          {extras.map((s) => (
            <label key={s}>
              <input
                type="checkbox"
                name="Services"
                value={s}
                defaultChecked={scope === "4" && s === "Optional care"}
              />
              <span>{s}</span>
            </label>
          ))}
          <p>
            We’ll check what fits your package and quote separately for anything
            outside it. Care is optional at $59 a month for up to 30 minutes.
          </p>
        </fieldset>
        <div className="pair">
          <label>
            Indicative budget
            <input
              name="Budget"
              maxLength={100}
              placeholder="e.g. 800 to 1,200"
            />
          </label>
          <label>
            Currency
            <input
              name="Currency"
              maxLength={3}
              pattern="[A-Za-z]{3}"
              title="Use a three-letter currency code, such as USD."
              list="currencies"
              placeholder="e.g. USD"
            />
            <datalist id="currencies">
              {["USD", "AUD", "CAD", "AED", "INR", "GBP", "EUR"].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </datalist>
          </label>
          <label>
            Preferred timeframe
            <input
              name="Timeframe"
              maxLength={180}
              placeholder="Date or flexible"
            />
          </label>
          <label>
            Project reference
            <select name="Reference" defaultValue={selected?.slug || ""}>
              <option value="">No reference</option>
              {projects.map((p) => (
                <option value={p.slug} key={p.slug}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Your name *
            <input
              name="Name"
              required
              pattern=".*\S.*"
              maxLength={180}
              autoComplete="name"
              placeholder="Alex"
            />
          </label>
          <label>
            Email *
            <input
              type="email"
              required
              pattern=".+@.+\..+"
              name="Email"
              maxLength={180}
              autoComplete="email"
              placeholder="alex@example.com"
            />
          </label>
        </div>
        <button className="cta">
          Review brief <span>↗</span>
        </button>
        <a href="/privacy" target="_blank" rel="noopener">
          Privacy ↗
        </a>
      </form>
      {draft && (
        <div className="receipt" tabIndex={-1} ref={result}>
          <svg className="signed" viewBox="0 0 58 40" aria-hidden="true">
            <path
              pathLength="1"
              d="M3 34 16 9Q20 1 24 9L37 34 M12 34 25 9Q29 1 33 9L46 34 M21 34 34 9Q38 1 42 9L55 34"
            />
          </svg>
          <h2>Brief ready</h2>
          <p>
            Nothing has been sent. Download a copy before leaving this page.
          </p>
          <blockquote>{draft.Goal}</blockquote>
          <dl>
            {entries
              .filter(([key]) => key !== "Goal")
              .map(([key, value]) => (
                <div key={key}>
                  <dt>{key === "Services" ? "Additional interests" : key}</dt>
                  <dd>
                    {key === "Reference"
                      ? projects.find((p) => p.slug === value)?.name
                      : value}
                  </dd>
                </div>
              ))}
          </dl>
          <a
            className="cta"
            download="Ashwove-brief.txt"
            href={
              "data:text/plain;charset=utf-8," + encodeURIComponent(download)
            }
          >
            Download copy ↓
          </a>
          <button
            onClick={() => {
              save(null);
              requestAnimationFrame(() =>
                document
                  .querySelector<HTMLInputElement>(".brief form input")
                  ?.focus(),
              );
            }}
          >
            Edit brief
          </button>
        </div>
      )}
    </section>
  );
}
