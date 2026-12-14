import { planKeys } from "./plan";
import { useEffect, useState } from "react";
import { flushSync } from "react-dom";

export const paths = [
  "/",
  "/treatments",
  "/colour-atelier",
  "/studio",
  "/appointments",
];
const pictures = [
  [13020889, 15491629, 35013068, 6663446, 17056221],
  [6663462, 17056221, 35013068, 13020889],
  [],
  [13068360, 6663462, 6135696],
  [],
];
const decoded = new Map<number, Promise<HTMLImageElement>>();
function prepare(page: number) {
  return Promise.all(
    pictures[page].map((id) => {
      if (!decoded.has(id)) {
        const picture = new Image();
        picture.src = "/" + id + ".webp";
        decoded.set(
          id,
          picture
            .decode()
            .catch(() => {
              decoded.delete(id);
            })
            .then(() => picture),
        );
      }
      return decoded.get(id);
    }),
  );
}
const current = () => Math.max(0, paths.indexOf(location.pathname));
export function useNavigation() {
  const [route, render] = useState(() => ({
    page: current(),
    key: 0,
    fromVisit: false,
    visited: false,
  }));
  useEffect(() => {
    let sequence = 0,
      active: ViewTransition | undefined;
    let path = location.pathname + location.search;
    let previous = current();
    let visited = previous === 4;
    history.scrollRestoration = "manual";
    const warm = () => paths.forEach((_, p) => prepare(p));
    const timer = setTimeout(warm, 650);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const remember = () => {
      history.replaceState({ ...history.state, y: scrollY }, "");
      path = location.pathname + location.search;
    };
    function go(url: URL, back = false) {
      const page = paths.indexOf(url.pathname);
      if (page < 0) return;
      const key = ++sequence;
      active?.skipTransition();
      const y = back ? history.state?.y : undefined;
      // Return to a page without restoring an outdated copy of the look or treatment.
      if (back) {
        const last = new URL(path, location.origin);
        for (const field of planKeys) {
          const value = last.searchParams.get(field);
          if (value === null) url.searchParams.delete(field);
          else url.searchParams.set(field, value);
        }
      }
      const headingPair =
        (page === 1 || page === 4) &&
        !!document.querySelector(".visit,.treat") &&
        scrollY < 30 &&
        !url.hash &&
        !y &&
        !document.querySelector("header.open");

      const mount = () => {
        if (key !== sequence) return;
        if (!back) {
          remember();
          history.pushState({}, "", url);
        }
        if (back) history.replaceState(history.state, "", url);
        path = location.pathname + location.search;
        flushSync(() =>
          render({ page, key, fromVisit: previous === 4, visited }),
        );
        previous = page;
        if (page === 4) visited = true;
        const anchor = document.getElementById(url.hash.slice(1));
        if (y == null && anchor) anchor.scrollIntoView({ behavior: "instant" });
        else scrollTo({ top: y ?? 0, behavior: "instant" });
        const target = anchor ?? document.querySelector("main");
        if (target) {
          target.tabIndex = -1;
          target.focus({ preventScroll: true });
        }
      };
      const reveal = () => {
        if (key !== sequence) return;
        if (!document.startViewTransition || reduced.matches) {
          mount();
          return;
        }
        const carry =
          location.pathname === "/colour-atelier" &&
          page === 4 &&
          url.searchParams.has("shade");
        document.documentElement.classList.toggle("carry", carry);
        document.documentElement.classList.toggle("pairing", headingPair);
        const transition = (active = document.startViewTransition(mount));
        transition.ready.catch(() => {});
        transition.finished.finally(() => {
          if (active === transition) {
            active = undefined;
            document.documentElement.classList.remove("carry", "pairing");
          }
        });
      };
      // Keep the previous surface mounted while a cold image decodes. A stalled request cannot trap a link.
      Promise.race([
        prepare(page),
        new Promise((resolve) => setTimeout(resolve, 240)),
      ]).then(reveal);
    }
    function click(e: MouseEvent) {
      const a =
        e.target instanceof Element ? e.target.closest("a[href]") : null;
      if (
        !(a instanceof HTMLAnchorElement) ||
        e.defaultPrevented ||
        e.button ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey ||
        a.target ||
        a.hasAttribute("download")
      )
        return;
      const url = new URL(a.href);
      if (url.origin !== location.origin || !paths.includes(url.pathname))
        return;
      if (a.getAttribute("href")?.startsWith("#")) {
        sequence++;
        active?.skipTransition();
        remember();
        return;
      }
      e.preventDefault();
      if (
        url.href === location.href &&
        a.closest("header,footer") &&
        !document.querySelector("header.open")
      ) {
        sequence++;
        active?.skipTransition();
        window.scrollTo({
          top: 0,
          behavior: reduced.matches ? "instant" : "smooth",
        });
        return;
      }
      go(url);
    }
    function pop() {
      if (path === location.pathname + location.search) {
        sequence++;
        active?.skipTransition();
        const anchor = document.getElementById(location.hash.slice(1));
        if (history.state?.y != null)
          scrollTo({ top: history.state.y, behavior: "instant" });
        else if (anchor) anchor.scrollIntoView({ behavior: "instant" });
        else scrollTo({ top: 0, behavior: "instant" });
        return;
      }
      go(new URL(location.href), true);
    }
    const settled = () => {
      if (path === location.pathname + location.search && !active) remember();
    };
    addEventListener("scrollend", settled);
    document.addEventListener("click", click);
    addEventListener("popstate", pop);
    addEventListener("sample", remember);
    return () => {
      sequence++;
      clearTimeout(timer);
      active?.skipTransition();
      history.scrollRestoration = "auto";
      removeEventListener("scrollend", settled);
      document.removeEventListener("click", click);
      removeEventListener("popstate", pop);
      removeEventListener("sample", remember);
    };
  }, []);
  return route;
}
