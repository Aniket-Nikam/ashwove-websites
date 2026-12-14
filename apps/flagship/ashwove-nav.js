// Served as a same-origin script in demo HTML only.
(() => {
  const current = document.currentScript.dataset.project;
  const sites = JSON.parse(
    decodeURIComponent(
      document.querySelector("meta[name=ashwove-sites]").content,
    ),
  );
  const names = {
    frequency: "F–01 FREQUENCY",
    vellum: "VELLUM",
    "little-rill": "Little Rill",
  };
  const order = Object.keys(names);
  const next = order[order.indexOf(current) + 1];
  const host = document.createElement("ashwove-portfolio");
  const root = host.attachShadow({ mode: "open" });
  root.innerHTML = `<style>
 :host{all:initial;font:600 16px/1.35 Arial,sans-serif;color:#101114}
 *{box-sizing:border-box}
 button,a{font:inherit;color:inherit;cursor:pointer;background:none;border:none;text-decoration:none;min-height:44px}

 svg{width:30px;display:block}

 #tab:hover,button:hover,a:hover{background:#fff}
 :focus-visible{outline:3px solid #204bce;outline-offset:-3px}
 dialog{color:inherit;background:#dce7ef;border:none;border-radius:24px;padding:20px;max-width:calc(100vw - 24px);width:355px;max-height:90dvh;overflow:auto;margin:auto auto max(12px,env(safe-area-inset-bottom)) 12px;box-shadow:0 10px 50px #10111420}
 dialog::backdrop{background:#10111444}
 div,a{display:flex;justify-content:space-between;align-items:center;gap:8px}
 h2{font-size:23px;letter-spacing:-.055em;margin:0}
 p{font-size:15px;font-weight:400;margin:8px 0 16px}
 a{border-top:1px solid #10111438;padding:10px 0}
 nav a:last-child{background:#101114;color:white;padding:12px 16px;margin-top:8px;border-radius:40px}
 nav a:last-child:hover{background:#b31118}
 @media(prefers-reduced-motion:no-preference){dialog[open]{animation:open .26s ease-out;transform-origin:bottom left}@keyframes open{from{transform:scale(.91);opacity:.6}}}
 </style>
 <button id="tab" aria-label="Ashwove portfolio and project navigation" aria-haspopup="dialog" title="Ashwove Studio portfolio">
 <svg viewBox="0 0 58 40" aria-hidden="true"><path d="M3 34 16 9Q20 1 24 9L37 34 M12 34 25 9Q29 1 33 9L46 34 M21 34 34 9Q38 1 42 9L55 34" stroke="#ce151b" fill="none" stroke-width="6"/></svg><span>Demo</span></button>
 <dialog aria-label="Ashwove Studio portfolio"><div><h2>Ashwove Studio</h2><button aria-label="Close portfolio">Close ×</button></div>
 <p>${names[current]} is a self-initiated concept. ${current === "frequency" ? "Listen freely. Nothing is for sale." : current === "vellum" ? "Use fictional details. No appointment is booked." : "Visit requests use sample choices only. No admission enquiry is sent."}</p>
 <nav></nav></dialog>`;
  const dialog = root.querySelector("dialog"),
    tab = root.querySelector("#tab");
  function link(text, href) {
    const a = document.createElement("a");
    a.href = href;
    a.textContent = text;
    const arrow = document.createElement("span");
    arrow.textContent = "↗";
    arrow.ariaHidden = "true";
    a.append(arrow);
    root.querySelector("nav").append(a);
  }

  link("View case study", sites.studio + "/work/" + current);
  if (next) link("Next · " + names[next], sites[next]);
  else link("Next · Ashwove Studio", sites.studio + "/#services");
  for (const id of order)
    if (id !== current && id !== next) link("Explore " + names[id], sites[id]);
  link("Start a project", sites.studio + "/enquiry?ref=" + current);
  document.body.prepend(host);
  tab.onclick = () => dialog.showModal();
  dialog.onclick = (e) => {
    if (e.target === dialog || e.target.closest("button,a")) dialog.close();
  };
  window.addEventListener("pagehide", () => dialog.close());
  // Reserve the rail before the app paints. Its links never compete for the
  // space occupied by the three sites' original controls.
  const theme = {
    frequency: ["#22211e", "#fff9ed"],
    vellum: ["#161a2b", "#e3efff"],
    "little-rill": ["#173e32", "#fffdf1"],
  }[current];
  const corrections = document.createElement("style");
  corrections.textContent = `
  html:root{padding-top:44px!important;scroll-padding-top:calc(44px + var(--nav,var(--head,96px)))}
  body header:not(.site-header){top:44px!important}
  .site-header{top:54px!important}
  .giraffe-scrollbar{top:54px!important}
  .open nav{top:calc(44px + var(--head))!important}
  .skip:focus{top:48px!important}
  ${current === "frequency" ? "@media(prefers-reduced-motion:no-preference){.hero{top:calc(44px + var(--nav))!important}} #listen{height:max(680px,calc(100svh - var(--nav) - 44px))!important}" : ""}
  ${current === "vellum" ? ".slip{scroll-margin-top:120px}" : ""}
  `;
  document.head.append(corrections);
  const extra = document.createElement("style");
  extra.textContent = `
  section{position:fixed;inset:0 0 auto;z-index:2147483600;display:flex;align-items:center;justify-content:space-between;background:${theme[0]};color:${theme[1]};height:44px;padding:0 clamp(12px,3.6vw,76px);font:600 14px Arial,sans-serif;letter-spacing:-.02em}
  section[aria-busy] svg{animation:wait .7s ease-in-out infinite alternate}@keyframes wait{to{opacity:.4}}@media(prefers-reduced-motion:reduce){section[aria-busy] svg{animation:none}} section a,#tab{border:0;display:flex;position:static;align-items:center;gap:9px;font:inherit;letter-spacing:inherit;width:auto;box-shadow:none;background:none;color:inherit;padding:0}
  #tab{padding-left:14px;gap:8px}
  section a:hover,#tab:hover{background:none;color:#fff}
  section a svg{width:19px;transition:transform .28s}
  section a:hover svg{transform:translateX(-4px)}
  section :focus-visible{outline:2px solid white;outline-offset:-2px}
  section small{font-size:13px;font-weight:400}
  #tab svg{width:23px}
  @media(max-width:640px){section small{display:none}}
  @media(prefers-reduced-motion:reduce){section a svg{transition:none}}
  `;
  const rail = document.createElement("section");
  rail.setAttribute("aria-label", "Ashwove portfolio");
  rail.innerHTML =
    '<a id="return"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12H3m7-7-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2"/></svg>Back to Ashwove</a><small>Self-initiated concept</small>';
  rail.firstChild.href = sites.studio + "/#" + current;
  tab.querySelector("path").setAttribute("stroke", "currentColor");
  tab.querySelector("span").remove();
  tab.append("Demo +");
  rail.append(tab);
  root.append(extra, rail);
  // Keep native transitions within each demo. The studio has its own router.
  window.addEventListener("pagereveal", (event) => {
    event.viewTransition?.ready.catch(() => {});
    const from = window.navigation?.activation?.from?.url;
    if (
      from &&
      sites[current].startsWith("/") &&
      !new URL(from).pathname.startsWith(sites[current])
    )
      event.viewTransition?.skipTransition();
  });
  root.addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (a && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      rail.setAttribute("aria-busy", "true");
    }
  });
  window.addEventListener("pageshow", () => {
    rail.removeAttribute("aria-busy");
  });
})();
