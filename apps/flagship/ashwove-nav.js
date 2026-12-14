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

  const index = order.indexOf(current);
  if (index < 0) return;
  const host = document.createElement("ashwove-portfolio");
  const root = host.attachShadow({ mode: "open" });
  const [ink, paper, tint] = {
    frequency: ["#211f1b", "#fffaf0", "#ff5129"],
    vellum: ["#151b31", "#eef5ff", "#fc405d"],
    "little-rill": ["#133e32", "#fff9e6", "#ffbd45"],
  }[current];
  const mark =
    '<svg width="31" height="23" viewBox="0 0 58 40" aria-hidden="true"><path d="M3 34 16 9Q20 1 24 9L37 34 M12 34 25 9Q29 1 33 9L46 34 M21 34 34 9Q38 1 42 9L55 34" stroke="currentColor" fill="none" stroke-width="6"/></svg>';
  const thread =
    '<svg class="thread" viewBox="0 0 160 28" aria-hidden="true"><path pathLength="1" d="M1 20 C42 20 66 1 84 15 S103 2 84 10 S103 24 159 8"/></svg>';
  root.innerHTML = `<style>
 :host{all:initial;--ink:${ink};--paper:${paper};--accent:${tint};font:700 14px/1.32 Manrope,Arial,sans-serif;letter-spacing:-.025em;color:var(--ink)}
 *{box-sizing:border-box}
 a,button{display:flex;align-items:center;gap:9px;min-height:44px;cursor:pointer;color:inherit;background:none;font:inherit;letter-spacing:inherit;border:0;padding:0;text-decoration:none}
 :focus-visible{outline:2px solid currentColor;outline-offset:-3px}
 section{position:fixed;inset:0 0 auto;z-index:2147483600;height:44px;display:flex;justify-content:space-between;align-items:center;padding:0 clamp(12px,3.6vw,76px);color:var(--paper);background:var(--ink)}
 #return{position:relative}
 #return svg{color:var(--accent)}
 #return:after{content:"";width:1px;height:15px;background:currentColor;opacity:.28;order:-1}
 #return b{order:-2;font:20px Arial;transition:transform .3s}
 #return:hover b{transform:translateX(-4px)}
 #tab{gap:12px}
 .stack{width:22px;display:grid;gap:3px;transform:skew(-24deg)}
 .stack i{display:block;height:2px;background:var(--accent);transition:transform .3s}
 #tab:hover i:first-child{transform:translateX(4px)}
 #tab:hover i:last-child{transform:translateX(-4px)}
 .edition{display:flex;align-items:center;gap:10px;font-weight:500;font-size:13px}
 .edition b{font-variant-numeric:tabular-nums;letter-spacing:.04em;font-size:11px}
 .thread{width:70px;fill:none;stroke:var(--accent);stroke-width:5}
 .thread path{stroke-dasharray:1}
 section:has(a:hover) .thread path,section[aria-busy] .thread path{animation:trace .7s ease-in-out}
 @keyframes trace{from{stroke-dashoffset:1}}
 dialog{position:fixed;inset:0 0 auto auto;margin:0;max-width:100%;width:410px;max-height:100dvh;padding:0 24px 24px;background:var(--paper);color:var(--ink);border:0;border-radius:0 0 0 26px;box-shadow:0 14px 60px #0002;overscroll-behavior:contain}
 dialog::backdrop{background:#10111450}
 dialog[open]{animation:unfold .32s both}
 @keyframes unfold{from{clip-path:ellipse(18% 6% at 84% 0)}to{clip-path:ellipse(150% 140% at 84% 0)}}
 .top{display:flex;justify-content:space-between;align-items:center;background:var(--ink);color:var(--paper);margin:0 -24px 22px;padding:0 24px}
 .top button{padding-inline:12px;margin-right:-10px}.top button:focus-visible{outline-offset:-5px;border-radius:10px}.top strong{display:flex;align-items:center;gap:10px}
 .top svg{color:var(--accent)}
 h2{font-size:clamp(22px,6vw,29px);line-height:1.1;letter-spacing:-.055em;margin:0}
 p{font-weight:500;font-size:15px;line-height:1.45;margin:10px 0 20px}
 nav a{border-top:1px solid #14203040;min-height:54px;font-size:16px;justify-content:space-between}
 nav a:hover{color:#af1620}
 nav a:last-child{border:none;border-radius:28px;background:var(--ink);padding:0 18px;color:var(--paper);margin-top:12px}
 nav b{font:22px Arial;transition:translate .25s}
 nav a:hover b{translate:3px -2px}
 @media(max-width:800px){.edition{display:none}}
 @media(max-width:370px){section{font-size:13px}#return{gap:6px}#return svg{width:23px}#tab{gap:7px}}
 @media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
 </style>
 <section aria-label="Ashwove portfolio"><a id="return"><b aria-hidden="true">←</b>${mark}Back to Ashwove</a>
 <span class="edition"><b>0${index + 1} / 03</b>${thread}Self-initiated concept</span>
 <button id="tab" aria-haspopup="dialog" aria-expanded="false" aria-describedby="disclosure">Projects<span class="stack" aria-hidden="true"><i></i><i></i><i></i></span></button></section>
 <dialog aria-label="Ashwove projects" aria-describedby="disclosure"><div class="top"><strong>${mark}Projects</strong><button autofocus>Close ×</button></div>
 <h2>${names[current]}</h2>
 <p id="disclosure">A self-initiated Ashwove concept. ${current === "frequency" ? "Listen freely. Nothing is for sale." : current === "vellum" ? "Use fictional details. No appointment is booked." : "Sample choices only. No admission enquiry is sent."}</p>
 <nav></nav></dialog>`;
  const rail = root.querySelector("section"),
    tab = root.querySelector("#tab"),
    dialog = root.querySelector("dialog");
  root.querySelector("#return").href = sites.studio + "/#" + current;
  function link(text, href) {
    const a = document.createElement("a");
    a.href = href;
    a.textContent = text;
    const arrow = document.createElement("b");
    arrow.ariaHidden = "true";
    arrow.textContent = "↗";
    a.append(arrow);
    root.querySelector("nav").append(a);
  }
  link("View case study", sites.studio + "/work/" + current);
  for (const [label, id] of [
    ["Previous", order[(index + 2) % 3]],
    ["Next", order[(index + 1) % 3]],
  ])
    link(label + " · " + names[id], sites[id]);
  link("Start a project", sites.studio + "/enquiry?ref=" + current);
  document.body.prepend(host);
  tab.onclick = () => {
    dialog.showModal();
    tab.setAttribute("aria-expanded", "true");
  };
  dialog.onclose = () => tab.setAttribute("aria-expanded", "false");
  dialog.onclick = (e) => {
    if (e.target === dialog || e.target.closest("a,button")) dialog.close();
  };
  window.addEventListener("pagehide", () => dialog.close());
  const corrections = document.createElement("style");
  corrections.textContent = `
  html:root{padding-top:44px!important;scroll-padding-top:calc(44px + var(--nav,var(--head,96px)))}
  ${current !== "little-rill" ? "body header:has(nav){top:44px!important}" : ""}
  .site-header{top:54px!important}
  .giraffe-scrollbar{top:54px!important}
  .open nav{top:calc(44px + var(--head))!important}
  .skip:focus{top:48px!important}
  ${current === "frequency" ? "@media(prefers-reduced-motion:no-preference){.hero{top:calc(44px + var(--nav))!important}} #listen{height:max(680px,calc(100svh - var(--nav) - 44px))!important}" : ""}
  ${current === "vellum" ? ".slip{scroll-margin-top:120px}" : ""}
  `;
  document.head.append(corrections);

  const reduced = matchMedia("(prefers-reduced-motion:reduce)");
  window.addEventListener("pagereveal", (e) => {
    e.viewTransition?.ready.catch(() => {});
    const from = window.navigation?.activation?.from?.url;
    if (
      reduced.matches ||
      (from &&
        sites[current].startsWith("/") &&
        !new URL(from).pathname.startsWith(sites[current]))
    )
      e.viewTransition?.skipTransition();
  });
  root.addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button)
      return;
    rail.setAttribute("aria-busy", "true");
    if (reduced.matches) {
      rail.removeAttribute("aria-busy");
      return;
    }
    const line = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    line.setAttribute("viewBox", "0 0 1000 400");
    line.setAttribute("preserveAspectRatio", "none");
    line.setAttribute("aria-hidden", "true");
    line.style.cssText =
      "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2147483640";
    line.innerHTML =
      '<path d="M-30 4 C340 14 700 420 600 200 S260 340 1050 90" pathLength="1" stroke-dasharray="1" fill="none" stroke="#eb1919" stroke-width="19"/>';
    if (!line.firstChild.animate) {
      rail.removeAttribute("aria-busy");
      return;
    }
    root.append(line);
    line.firstChild
      .animate(
        [
          { strokeDashoffset: 1 },
          { strokeDashoffset: 0 },
          { strokeDashoffset: -1 },
        ],
        { duration: 870, easing: "ease-in-out" },
      )
      .finished.finally(() => {
        line.remove();
        rail.removeAttribute("aria-busy");
      })
      .catch(() => {});
  });
  window.addEventListener("pageshow", () => rail.removeAttribute("aria-busy"));
})();
