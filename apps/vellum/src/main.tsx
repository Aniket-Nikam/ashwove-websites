import { Arrow } from "./controls";
import { Bottle, Mark } from "./Pigment";
import { Atelier, Tip, shades, useSample } from "./Atelier";
import { Treatments, Visit, groups, services } from "./Visit";
import { useState, useLayoutEffect, useEffect } from "react";
import { createRoot } from "react-dom/client";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "@fontsource/manrope/latin-800.css";
import "@fontsource/manrope/latin-500.css";
import "./style.css";
import "./pages.css";

gsap.registerPlugin(ScrollTrigger);
const pages = [
  "Home",
  "Treatments",
  "Colour Atelier",
  "The Studio",
  "Appointments",
];
const paths = [
  "/",
  "/treatments",
  "/colour-atelier",
  "/studio",
  "/appointments",
];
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
      <a className="logo" href={link("/")} aria-label="Vellum home">
        <Mark /> <span>Vellum</span>
      </a>
      <a className="book" href={link("/appointments")}>
        Appointments <Arrow />
      </a>
      <button
        className="menu"
        aria-expanded={open}
        onClick={() => toggle(!open)}
      >
        {open ? "Close" : "Menu"}
        <i />
      </button>
      <nav>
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
  const [i, set] = useState(
    Math.max(
      0,
      looks.findIndex((x) => x.id === id),
    ),
  );
  const shade = looks[i].id;
  function pick(n: number) {
    set(n);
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
            href={
              "/colour-atelier?shade=" +
              shade +
              "&finish=" +
              finish +
              "&shape=" +
              shape
            }
          >
            <Bottle id={shade} />
          </a>
        </div>
        <div className="headline">
          <h1>
            <span>Nail &amp;</span> <span>Beauty</span> <span>Atelier</span>
          </h1>
          <a className="action" href={link("/treatments")}>
            Find a treatment <Arrow />
          </a>
        </div>
        <div className="rack">
          <div>
            {looks.map((x, j) => (
              <button
                key={x.id}
                aria-label={"Show " + shades[x.id][0]}
                aria-pressed={i === j}
                onClick={() => pick(j)}
              >
                <Tip id={x.id} shape={1} finish={0} />
              </button>
            ))}
          </div>
          <a
            aria-live="polite"
            href={
              "/colour-atelier?shade=" +
              shade +
              "&finish=" +
              finish +
              "&shape=" +
              shape
            }
          >
            {shades[shade][0]} <Arrow />
          </a>
        </div>
        <a href="#services" className="down">
          <Arrow angle={90} />
          Scroll to explore
        </a>
      </section>
      <section id="services" className="index">
        <div>
          <h2>At the table</h2>
          <p>
            Bring a favourite ring, a swatch of fabric or just your hands. We’ll
            shape one nail first, then compare colour against your skin.
          </p>
          <a className="textlink" href={link("/studio")}>
            Meet the studio <Arrow />
          </a>
        </div>
        <div className="directory">
          {groups.map((g, j) => (
            <a href={link("/treatments") + "#" + g.replace(" ", "-")} key={g}>
              <div className="cut">
                <img
                  src={
                    "/" + [6663446, 15491629, 35013068, 13020889][j] + ".webp"
                  }
                  alt=""
                />
              </div>
              <strong>
                {g} <Arrow />
              </strong>
              <small>From ${services.find((x) => x.group === g)?.price}</small>
            </a>
          ))}
        </div>
      </section>
      <section className="shelf">
        <h2>Colour Atelier</h2>
        <p>Pick a bottle to try the shade in three finishes.</p>
        <div>
          {[0, 1, 7, 5, 10, 11, 12, 14].map((n) => (
            <a
              key={n}
              href={
                "/colour-atelier?shade=" +
                n +
                "&finish=" +
                finish +
                "&shape=" +
                shape
              }
            >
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
        </p>
        <figure>
          <img
            src="/13068360.webp"
            alt="Manicure tables and articulated lamps beside the glass wall"
          />
        </figure>
      </div>
      <div className="process">
        <figure>
          <img src="/6663462.webp" alt="Rounded red nails against linen" />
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
          <img src="/6135696.webp" alt="A brush laying down red lacquer" />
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
function Footer() {
  const { link } = useSample();
  return (
    <footer>
      <a className="logo" href={link("/")}>
        <Mark />
        Vellum
      </a>
      <div>
        {pages.slice(1).map((v, i) => (
          <a key={v} href={link(paths[i + 1])}>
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
        Top <Arrow angle={-90} />
      </button>
      <small>A portfolio concept by Ashwove Studio. No live bookings.</small>
    </footer>
  );
}

function App() {
  const page = Math.max(0, paths.indexOf(location.pathname));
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
      const ease = "power3.out";
      if (!page) {
        gsap
          .timeline({ defaults: { ease, duration: 1.05 } })
          .from(".mirror", { rotation: 10, scale: 0.89, xPercent: 6 }, 0)
          .from(
            ".lens img:first-child",
            { scale: 1.12, clearProps: "transform" },
            0,
          )
          .from(".headline span", { xPercent: -6, stagger: 0.07 }, 0)
          .from(
            ".object",
            { rotation: -24, yPercent: 16, duration: 1.25 },
            0.12,
          );
        gsap.to(".art", {
          yPercent: 9,
          ease: "none",
          scrollTrigger: {
            trigger: ".cover",
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
        gsap.from(".shelf div a", {
          rotation: -9,
          y: 32,
          duration: 0.65,
          stagger: 0.06,
          ease,
          scrollTrigger: { trigger: ".shelf", start: "top 78%", once: true },
        });
      }
      gsap.utils.toArray<HTMLElement>(".fan").forEach((fan) => {
        gsap.from(fan.querySelectorAll(".pivot"), {
          "--opening": (i: number) => (2 - i) * 20 + "deg",
          duration: 0.82,
          ease,
          stagger: 0.045,
          scrollTrigger: { trigger: fan, start: "top 90%", once: true },
        });
      });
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
    if (anchor && !scrollY) {
      document.fonts.ready.then(() => {
        if (anchor.isConnected && !scrollY)
          anchor.scrollIntoView({ behavior: "instant" });
      });
    }
    return () => mm.revert();
  }, [page]);
  return (
    <>
      <Header page={page} />
      <main className={page ? "inner" : ""}>
        {[<Home />, <Treatments />, <Atelier />, <Studio />, <Visit />][page]}
      </main>
      <Footer />
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
