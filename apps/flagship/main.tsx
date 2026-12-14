import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { loom } from "./loom";
import { projects, Cover, Study } from "./projects";
import { Services, Studio, Privacy, Brief } from "./business";
import "./style.css";
import "./signature.css";
import "./motion.css";
import { usePage } from "./routing";
const links = (
  <>
    <a href="/#work">Work</a>
    <a href="/#services">Services</a>
    <a href="/#studio">Studio</a>
  </>
);
function Header({ slug }: { slug?: string }) {
  const enquiry = slug ? "/enquiry?ref=" + slug : "/enquiry";
  const menu = useRef<HTMLDialogElement>(null);
  return (
    <header>
      <a href="/" aria-label="Ashwove Studio home">
        <img width="54" src="/mark.svg" alt="" />
      </a>
      <nav>{links}</nav>
      <a className="cta" href={enquiry}>
        Start a project <span>↗</span>
      </a>
      <button
        className="menu"
        aria-haspopup="dialog"
        onClick={() => menu.current?.showModal()}
      >
        Menu
      </button>
      <dialog
        aria-label="Site navigation"
        ref={menu}
        onClick={() => menu.current?.close()}
      >
        <button>Close ×</button>
        <nav>
          <a href="/">Home</a>
          {links}
          <a href={enquiry}>Enquiry</a>
          <a href="/privacy">Privacy</a>
        </nav>
      </dialog>
    </header>
  );
}
function Hero({ paused, toggle }: { paused: boolean; toggle: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => loom(ref.current!, paused), [paused]);
  return (
    <section className="opening">
      <div className="stage">
        <h1>Ashwove</h1>
        <canvas ref={ref} aria-hidden="true" />
        <div className="base">
          <p>
            Independent web design
            <br />& development studio
          </p>
          <a href="#work" aria-label="Explore our work">
            <img src="/deck.svg" alt="" />
            Explore our work <span className="circle">↓</span>
          </a>
        </div>
        <button
          className="motion"
          onClick={toggle}
          aria-label={paused ? "Play motion" : "Pause motion"}
        >
          {paused ? "▶" : "Ⅱ"}
        </button>
      </div>
    </section>
  );
}
function App() {
  const [paused, pause] = useState(
    matchMedia("(prefers-reduced-motion:reduce)").matches,
  );
  const { home, path, project } = usePage(paused);
  const visited = useRef(home);
  if (home) visited.current = true;
  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion:reduce)");
    const update = () => pause(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle("paused", paused);
  }, [paused]);
  return (
    <>
      <a href="#main" className="skip">
        Skip navigation
      </a>
      <Header slug={project?.slug} />
      <main id="main">
        {visited.current && (
          <div hidden={!home}>
            <Hero paused={paused} toggle={() => pause(!paused)} />
            <section id="work">
              <div className="heading">
                <h2>Selected work</h2>
                <p>
                  Three self-initiated
                  <br />
                  portfolio concepts
                </p>
              </div>
              {projects.map((p) => (
                <Cover key={p.slug} project={p} />
              ))}
            </section>
            <Services />
            <Studio />
          </div>
        )}
        {home ? null : project ? (
          <Study project={project} />
        ) : path === "/enquiry" ? (
          <Brief />
        ) : path === "/privacy" ? (
          <Privacy />
        ) : (
          <section className="plain">
            <h1>Page not found</h1>
            <a href="/">Return to Ashwove ↗</a>
          </section>
        )}
      </main>
      <footer className={home ? "invitation" : undefined}>
        {home && (
          <p>
            What would you like your customers to do? Build a brief around that
            first interaction.
          </p>
        )}
        {path !== "/enquiry" && (
          <a
            className="finish"
            href={project ? "/enquiry?ref=" + project.slug : "/enquiry"}
          >
            Start a project
            <span>↗</span>
          </a>
        )}
        <div>
          <a href="/">© Ashwove Studio</a>
          <a href="/privacy">Privacy & contact</a>
          <a href="#root">Back to top ↑</a>
        </div>
      </footer>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
