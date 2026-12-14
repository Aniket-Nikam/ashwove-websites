import { Arrow } from "./controls";
import { Bottle, Mark } from "./Pigment";
import { Atelier, Tip, shades, useSample, numberParam } from "./Atelier";
import { hours } from "./hours";
import { Treatments, Visit, groups, services, emptyDraft } from "./Visit";
import { useState, useLayoutEffect, useEffect } from "react";
import { createRoot } from "react-dom/client";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "@fontsource/manrope/latin-800.css";
import "@fontsource/manrope/latin-500.css";
import "./style.css";
import "./pages.css";
import "./consultation.css";

gsap.registerPlugin(ScrollTrigger);
const pages = [
  "Home",
  "Treatments",
  "Colour Atelier",
  "The Studio",
  "Appointments",
];
import { paths, useNavigation } from "./navigation";
function Header({ page }: { page: number }) {
  const { link } = useSample();
  const [open, toggle] = useState(false);
  useLayoutEffect(() => {
    const background = document.querySelectorAll<HTMLElement>("main, footer");
    background.forEach((el) => (el.inert = open));
    const close = () => toggle(false);
    addEventListener("resize", close);
    addEventListener("pageshow", close);
    return () => {
      background.forEach((el) => (el.inert = false));
      removeEventListener("resize", close);
      removeEventListener("pageshow", close);
    };
  }, [open]);
  const [solid, set] = useState(scrollY > 20);
  useEffect(() => {
    const update = () => set(scrollY > 20);
    const escape = (e: KeyboardEvent) => {
      if (open && e.key === "Escape") {
        toggle(false);
        document.querySelector<HTMLButtonElement>(".menu")?.focus();
      }
    };
    addEventListener("scroll", update);
    addEventListener("keydown", escape);
    return () => {
      removeEventListener("scroll", update);
      removeEventListener("keydown", escape);
    };
  }, [open]);
  return (
    <header className={open ? "open" : page || solid ? "solid" : ""}>
      <a
        className="logo"
        href={link("/")}
        aria-current={!page ? "page" : undefined}
        aria-label="Vellum home"
      >
        <Mark /> <span>Vellum</span>
      </a>
      <a
        className="book"
        aria-current={page === 4 ? "page" : undefined}
        href={link("/appointments")}
      >
        Appointments <Arrow />
      </a>
      <button
        className="menu"
        aria-controls="primary"
        aria-expanded={open}
        onClick={() => toggle(!open)}
      >
        {open ? "Close" : "Menu"}
        <i />
      </button>
      <nav id="primary" aria-label="Main">
        {pages.slice(open ? 0 : 1, 4).map((label) => (
          <a
            key={label}
            aria-current={pages[page] === label ? "page" : undefined}
            href={link(paths[pages.indexOf(label)])}
          >
            {label}
          </a>
        ))}
      </nav>
    </header>
  );
}
const looks = [
  { pic: 13020889, id: 2, alt: "Red nails framing a carmine lip" },
  { pic: 15491629, id: 1, alt: "A fine French tip on champagne satin" },
  {
    pic: 35013068,
    id: 3,
    alt: "Glossy wine lacquer alongside a metallic accent",
  },
];
function Home() {
  const { link, id, finish, shape } = useSample();
  const i = Math.max(
    0,
    looks.findIndex((x) => x.id === id),
  );
  const shade = id < 0 ? looks[i].id : id;
  const [study, setStudy] = useState(0);
  useLayoutEffect(() => {
    const directory = document.querySelector<HTMLElement>(".directory")!;
    const mm = gsap.matchMedia();
    mm.add(
      "(min-width:701px) and (prefers-reduced-motion:no-preference)",
      () => {
        ScrollTrigger.create({
          trigger: directory,
          start: "top 68%",
          end: "bottom 44%",
          onUpdate: (self) => {
            if (!directory.matches(":focus-within"))
              setStudy(Math.min(3, Math.floor(self.progress * 4)));
          },
        });
      },
    );
    return () => mm.revert();
  }, []);
  function pick(n: number) {
    const query = new URLSearchParams(location.search);
    query.set("shade", String(looks[n].id));
    history.replaceState(null, "", "?" + query);
    dispatchEvent(new Event("sample"));
  }
  return (
    <>
      <section className="cover">
        <div className="art">
          <div className="mirror">
            <div className="lens">
              <i className="reflection" />
              {looks.map((x, j) => (
                <img
                  key={x.pic}
                  className={i === j ? "shown" : ""}
                  src={"/" + x.pic + ".webp"}
                  alt={i === j ? x.alt : ""}
                  fetchPriority={j ? "low" : "high"}
                  onError={(e) => {
                    const img = e.currentTarget;
                    if (!img.src.endsWith("6663446.webp")) {
                      img.src = "/6663446.webp";
                      img.alt = "A red manicure against cotton";
                    }
                  }}
                />
              ))}
            </div>
          </div>
          <a
            className="object"
            aria-label={"Explore " + shades[shade][0]}
            href={link("/colour-atelier", shade)}
          >
            <Bottle id={shade} />
          </a>
        </div>
        <div className="headline">
          <h1>
            <span>Nail &amp;</span> <span>Beauty</span> <span>Atelier</span>
          </h1>
          <p>
            Manicures, pedicures, nail art and brows at our independent studio,
            by appointment.
          </p>
          <a className="action" href={link("/treatments")}>
            View treatments & prices <Arrow />
          </a>
        </div>
        <div className="rack" role="group" aria-label="Preview a shade">
          <div>
            {looks.map((x, j) => (
              <button
                key={x.id}
                aria-label={"Show " + shades[x.id][0]}
                aria-pressed={shade === x.id}
                onClick={() => pick(j)}
              >
                <Tip id={x.id} shape={shape} finish={finish} />
              </button>
            ))}
          </div>
          <a aria-live="polite" href={link("/colour-atelier", shade)}>
            {shades[shade][0]} <Arrow />
          </a>
        </div>
        <a href="#services" className="down">
          <Arrow angle={90} />
          Explore treatments
        </a>
      </section>
      <section id="services" className="index">
        <div>
          <h2>Treatments</h2>
          <p>
            Bring a favourite ring, a swatch of fabric or just your hands. We’ll
            shape one nail first, then compare colour against your skin.
          </p>
          <a className="textlink" href={link("/studio")}>
            Meet the studio <Arrow />
          </a>
        </div>
        <div className="directory" data-study={study}>
          <div className="portrait" aria-hidden="true">
            {[6663446, 17056221, 35013068, 13020889].map((pic, n) => (
              <img
                key={pic}
                className={study === n ? "current" : ""}
                src={"/" + pic + ".webp"}
                alt=""
              />
            ))}
          </div>
          {groups.map((g, j) => (
            <a
              onPointerOver={() => setStudy(j)}
              onFocus={() => setStudy(j)}
              data-current={study === j}
              href={link("/treatments") + "#" + g.replace(" ", "-")}
              key={g}
            >
              <div className="cut">
                <img
                  src={
                    "/" + [6663446, 17056221, 35013068, 13020889][j] + ".webp"
                  }
                  alt=""
                />
              </div>
              <strong>
                {g} <Arrow />
              </strong>
              <small>
                From ${services.find((x) => x.group === g)?.price} ·{" "}
                {services.find((x) => x.group === g)?.time} min
              </small>
            </a>
          ))}
        </div>
      </section>
      <section className="shelf">
        <h2>Colour Atelier</h2>
        <p>Pick a bottle to try the shade in three finishes.</p>
        <div>
          {[0, 1, 7, 5, 10, 11, 12, 14].map((n) => (
            <a key={n} href={link("/colour-atelier", n)}>
              <Bottle id={n} />
              <span>{shades[n][0]}</span>
            </a>
          ))}
        </div>
        <a className="action" href={link("/colour-atelier")}>
          Explore all 15 shades <Arrow />
        </a>
      </section>
    </>
  );
}
function Studio() {
  const { link } = useSample();
  return (
    <section className="studio">
      <div className="room">
        <h1>The Studio</h1>
        <p>
          Vellum is an independent nail and beauty atelier. One seat at the
          table, one appointment at a time.
          <span className="hours">{hours}</span>
        </p>
        <figure>
          <img
            src="/13068360.webp"
            alt="White chairs and dark tables beside a glass partition"
          />
        </figure>
      </div>
      <div className="process">
        <figure>
          <img
            src="/6663462.webp"
            alt="Red lacquer on hands resting on soft fabric"
          />
        </figure>
        <div>
          <h2>One nail first</h2>
          <p>
            How long do you like to wear your nails? Is there a corner that
            catches? We start with one nail so you can feel the curve before we
            shape the rest.
          </p>
        </div>
        <figure>
          <img
            src="/6135696.webp"
            alt="A technician working on a red manicure"
          />
        </figure>
        <div>
          <h2>Two kinds of light</h2>
          <p>
            We try lacquer tips under the lamp and by the window. A wine red can
            look brown at the table and turn plum in daylight.
          </p>
          <a className="textlink" href={link("/colour-atelier")}>
            Try the collection <Arrow />
          </a>
        </div>
      </div>
      <div className="prep">
        <h2>Before your visit</h2>
        <p>
          Come with bare nails or add gel removal to your enquiry. For detailed
          art, choose Full composition and describe your colours.
        </p>
        <a className="action" href={link("/treatments")}>
          Compare treatments <Arrow />
        </a>
      </div>
    </section>
  );
}
function Footer({ page }: { page: number }) {
  const { link } = useSample();
  return (
    <footer>
      <a className="logo" href={link("/")}>
        <Mark />
        Vellum
      </a>
      <div role="navigation" aria-label="Footer">
        {pages.slice(1).map((v, i) => (
          <a
            key={v}
            aria-current={page === i + 1 ? "page" : undefined}
            href={link(paths[i + 1])}
          >
            {v}
          </a>
        ))}
      </div>
      <button
        onClick={() =>
          window.scrollTo({
            top: 0,
            behavior: matchMedia("(prefers-reduced-motion:reduce)").matches
              ? "instant"
              : "smooth",
          })
        }
      >
        Back to top <Arrow angle={-90} />
      </button>
      <small>A portfolio concept by Ashwove Studio. No live bookings.</small>
    </footer>
  );
}

function App() {
  const { page, key, fromVisit, visited } = useNavigation();
  const [draft, setDraft] = useState(emptyDraft);
  const returning =
    fromVisit ||
    (visited &&
      (draft !== emptyDraft ||
        numberParam("service", services.length, -1) >= 0));
  useLayoutEffect(() => {
    document.title = page
      ? pages[page] + " | VELLUM"
      : "VELLUM | Nail & Beauty Atelier";
    document
      .querySelector("meta[name=description]")!
      .setAttribute(
        "content",
        [
          "An independent nail and beauty atelier. Discover Vellum treatments and lacquer collections.",
          "Compare manicures, pedicures, nail art and brow services with illustrative prices and timings.",
          "Try fifteen Vellum shades in three shapes and finishes on an interactive sample fan.",
          "Inside the Vellum studio, from shaping to comparing colours in the light.",
          "Preview a Vellum appointment enquiry. Portfolio demo only, no real bookings.",
        ][page],
      );

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const compact = matchMedia("(max-width:700px)").matches;
      if (!page) {
        if (!key && !scrollY && !location.hash) {
          gsap
            .timeline({ defaults: { duration: 1.12, ease: "power3.out" } })
            .from(
              ".mirror",
              {
                rotation: compact ? -8 : 13,
                scale: 0.86,
                xPercent: compact ? 0 : 7,
              },
              0,
            )
            .fromTo(
              ".lens",
              { clipPath: "ellipse(23% 46% at 65% 61%)" },
              {
                clipPath: "ellipse(67% 67% at 50% 50%)",
                clearProps: "clipPath",
              },
              0,
            )

            .from(
              ".headline h1 span",
              {
                yPercent: 14,
                opacity: 0.18,
                stagger: 0.075,
                duration: 0.82,
                clearProps: "opacity,transform",
              },
              0.04,
            )
            .from(
              ".object",
              { rotation: -31, yPercent: compact ? 13 : 21 },
              0.12,
            )
            .fromTo(
              ".reflection",
              { x: 0, xPercent: -110 },
              { xPercent: 110, ease: "power2.inOut", clearProps: "transform" },
              0.04,
            );
        }
        gsap
          .timeline({
            scrollTrigger: {
              trigger: ".cover",
              start: "top top",
              end: "bottom top",
              scrub: true,
            },
          })
          .to(
            ".art",
            { yPercent: compact ? 4 : 12, rotation: -7, ease: "none" },
            0,
          )
          .to(".object", { xPercent: -20, ease: "none" }, 0)
          .to(".lens", { scale: 0.93, ease: "none" }, 0);
        if (compact) {
          gsap.utils.toArray<HTMLElement>(".cut img").forEach((img) =>
            gsap.fromTo(
              img,
              { yPercent: -5, scale: 1.14 },
              {
                yPercent: 5,
                ease: "none",
                scrollTrigger: {
                  trigger: img.parentElement!,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: true,
                },
              },
            ),
          );
        }
        gsap.from(".shelf div a", {
          xPercent: (i: number) => (compact ? 1.5 - (i % 4) : 3.5 - i) * 15,
          rotation: (i: number) => ((i % 4) - 1.5) * -9,
          yPercent: 18,
          stagger: 0.035,
          ease: "power2.out",
          scrollTrigger: {
            trigger: ".shelf div",
            start: "top bottom",
            end: "center 70%",
            scrub: true,
          },
        });
      }
      gsap.utils.toArray<HTMLElement>("figure").forEach((box) => {
        gsap.fromTo(
          box.querySelector("img"),
          { scale: 1.13 },
          {
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: box,
              start: "top bottom",
              end: "bottom 45%",
              scrub: true,
            },
          },
        );
      });
    });
    const anchor = document.getElementById(location.hash.slice(1));
    if (!key && anchor && !scrollY) {
      document.fonts.ready.then(() => {
        if (anchor.isConnected && !scrollY)
          anchor.scrollIntoView({ behavior: "instant" });
      });
    }
    return () => mm.revert();
  }, [page, key]);
  return (
    <>
      <div className="rim" aria-hidden="true" />
      <Header key={"head" + key} page={page} />
      <main key={key} tabIndex={-1} className={page ? "inner" : ""}>
        {
          [
            <Home />,
            <Treatments returning={returning} />,
            <Atelier returning={returning} />,
            <Studio />,
            <Visit draft={draft} update={setDraft} />,
          ][page]
        }
      </main>
      <Footer page={page} key={"footer" + key} />
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
