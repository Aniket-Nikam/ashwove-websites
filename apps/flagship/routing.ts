import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { projects } from "./projects";

const homeTitle = document.title;
const description = document.querySelector<HTMLMetaElement>(
  "meta[name=description]",
)!;
const homeDescription = description.content;
export function usePage(paused: boolean) {
  const [path, setPath] = useState(location.pathname.replace(/\/$/, "") || "/");
  const home = path === "/";
  const project = projects.find((p) => "/work/" + p.slug === path);
  useEffect(() => {
    const title =
      project?.name ??
      (path === "/enquiry"
        ? "Start a project"
        : path === "/privacy"
          ? "Privacy & contact"
          : "Page not found");
    document.title = home ? homeTitle : title + " | Ashwove Studio";
    description.content = project
      ? project.name +
        " is a self-initiated portfolio concept. " +
        project.intro
      : path === "/enquiry"
        ? "Prepare and download an Ashwove project brief locally."
        : path === "/privacy"
          ? "How Ashwove Studio handles your local project brief."
          : homeDescription;
  }, [path]);
  useEffect(() => {
    history.scrollRestoration = "manual";
    let active: ViewTransition | undefined;
    function render(url: URL, y?: number) {
      const next = url.pathname.replace(/\/$/, "") || "/";
      const slug = projects.find((p) => "/work/" + p.slug === next)?.slug;
      // Capture the complete composition so its letters and artwork travel together.
      const returning =
        next === "/" &&
        project &&
        (y != null || url.hash === "#" + project.slug);
      const art =
        slug && home
          ? document.getElementById(slug)
          : returning
            ? document.querySelector<HTMLElement>("article .cover")
            : null;
      const rect = art?.getBoundingClientRect();
      const shared =
        art &&
        rect &&
        rect.bottom > 0 &&
        rect.top < innerHeight &&
        !paused &&
        typeof document.startViewTransition === "function";
      let destination: HTMLElement | null = null;
      const change = () => {
        art?.style.removeProperty("view-transition-name");
        flushSync(() => setPath(next));
        if (shared) {
          destination = returning
            ? document.getElementById(project!.slug)
            : document.querySelector<HTMLElement>("article .cover");
          if (destination)
            destination.style.viewTransitionName = "selected-art";
        }
        const target = document.getElementById(url.hash.slice(1));
        const focus = target ?? document.getElementById("main")!;
        focus.tabIndex = -1;
        focus.focus({ preventScroll: true });
        if (y != null) scrollTo(0, y);
        else if (target) target.scrollIntoView();
        else scrollTo(0, 0);
      };
      active?.skipTransition();
      if (paused || !document.startViewTransition || next === path) {
        change();
        return;
      }
      if (shared) {
        art.style.viewTransitionName = "selected-art";
        document.documentElement.dataset.coverTransition = "";
      }
      active = document.startViewTransition(change);
      const cleanup = () => {
        destination?.style.removeProperty("view-transition-name");
        delete document.documentElement.dataset.coverTransition;
      };
      active.finished.then(cleanup, cleanup);
      active.ready.catch(() => {
        /* A second navigation may skip the first animation. */
      });
    }
    const click = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey
      )
        return;
      const link = (event.target as Element).closest("a");
      if (
        !link ||
        link.classList.contains("live") ||
        link.target ||
        link.hasAttribute("download") ||
        link.origin !== location.origin ||
        (link.search !== location.search && link.pathname === path)
      )
        return;
      if (link.pathname === path && link.hash && link.hash === location.hash)
        return;
      event.preventDefault();
      history.replaceState({ y: scrollY }, "");
      history.pushState(null, "", link.href);
      render(new URL(link.href));
    };
    const back = (event: PopStateEvent) =>
      render(new URL(location.href), event.state?.y);
    document.addEventListener("click", click);
    window.addEventListener("popstate", back);
    return () => {
      document.removeEventListener("click", click);
      window.removeEventListener("popstate", back);
    };
  }, [paused, path]);
  return { path, project, home };
}
