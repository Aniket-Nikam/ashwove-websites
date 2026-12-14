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
 #tab{position:fixed;bottom:var(--place,24px);left:0;z-index:2147483600;background:#dce7ef;border-radius:0 26px 26px 0;box-shadow:0 1px 10px #10111430;display:grid;place-items:center;width:52px;padding-right:10px}
 svg{width:30px;display:block}
 #tab span{font-size:11px;letter-spacing:.02em}
 #tab:hover,button:hover,a:hover{background:#fff}
 :focus-visible{outline:3px solid #204bce;outline-offset:-3px}
 dialog{color:inherit;background:#dce7ef;border:none;border-radius:24px;padding:20px;max-width:calc(100vw - 24px);width:355px;max-height:90dvh;overflow:auto;margin:auto auto max(12px,env(safe-area-inset-bottom)) 12px;box-shadow:0 10px 50px #10111420}
 dialog::backdrop{background:#10111444}
 div,a{display:flex;justify-content:space-between;align-items:center;gap:8px}
 h2{font-size:23px;letter-spacing:-.055em;margin:0}
 p{font-size:15px;font-weight:400;margin:8px 0 16px}
 a{border-top:1px solid #10111438;padding:10px 0}
 a:last-child{background:#101114;color:white;padding:12px 16px;margin-top:8px;border-radius:40px}
 a:last-child:hover{background:#b31118}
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
  link("Return to Ashwove", sites.studio + "/#" + current);
  link("View case study", sites.studio + "/work/" + current);
  if (next) link("Next · " + names[next], sites[next]);
  else link("Next · Ashwove Studio", sites.studio + "/#services");
  for (const id of order)
    if (id !== current && id !== next) link("Explore " + names[id], sites[id]);
  link("Start a project", sites.studio + "/enquiry?ref=" + current);
  document.body.append(host);
  tab.onclick = () => dialog.showModal();
  dialog.onclick = (e) => {
    if (e.target === dialog || e.target.closest("button,a")) dialog.close();
  };
  window.addEventListener("pagehide", () => dialog.close());
  // Re-evaluate only after the viewport settles. Prefer an empty margin on the
  // same side. Test actual line boxes, not the full width of paragraph blocks.
  let timer,
    side = "left",
    previous = 24;
  function position() {
    if (dialog.open) return;
    const w = innerWidth,
      h = innerHeight;
    const controls = [],
      ink = [],
      art = [];
    function add(list, r) {
      if (
        r.width &&
        r.height &&
        r.top < h &&
        r.bottom > 0 &&
        (r.left < 56 || r.right > w - 56)
      )
        list.push(r);
    }
    for (const el of document.querySelectorAll(
      'a,button,input,select,textarea,summary,[role=button],[role=slider],[tabindex="0"],audio,video,canvas,header,nav',
    )) {
      const style = getComputedStyle(el);
      if (style.visibility !== "hidden" && style.pointerEvents !== "none")
        add(controls, el.getBoundingClientRect());
    }
    for (const el of document.querySelectorAll("img,svg,picture"))
      add(art, el.getBoundingClientRect());
    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT,
    );
    const range = document.createRange();
    for (let node; (node = walker.nextNode()); ) {
      if (
        !node.textContent.trim() ||
        node.parentElement.closest("script,style,svg,button,a,option,select")
      )
        continue;
      range.selectNodeContents(node);
      for (const r of range.getClientRects()) add(ink, r);
    }
    let best = Infinity,
      choice;
    for (const edge of [side, side === "left" ? "right" : "left"]) {
      for (let y = 16; y < h - 100; y += 8) {
        const overlaps = (r) =>
          r.bottom > h - y - 50 &&
          r.top < h - y + 4 &&
          (edge === "left" ? r.left < 54 : r.right > w - 54);
        const score =
          (controls.some(overlaps) ? 10000 : 0) +
          (ink.some(overlaps) ? 1000 : 0) +
          (art.some(overlaps) ? 100 : 0) +
          (edge !== side ? 12 : 0) +
          Math.abs(previous - y) / h;
        if (score < best) {
          choice = { edge, y };
          best = score;
        }
      }
    }
    if (choice) {
      side = choice.edge;
      previous = choice.y;
      tab.style.cssText =
        "bottom:" +
        previous +
        "px;" +
        side +
        ":0;" +
        (side === "left"
          ? "right:auto"
          : "left:auto;border-radius:26px 0 0 26px;padding:0 4px 0 8px");
    }
    tab.style.opacity = "1";
    tab.style.pointerEvents = "auto";
  }
  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(position, 100);
  }
  window.addEventListener(
    "scroll",
    () => {
      if (root.activeElement !== tab) {
        tab.style.opacity = "0";
        tab.style.pointerEvents = "none";
      }
      schedule();
    },
    { passive: true },
  );
  tab.onfocus = position;
  for (const type of [
    "resize",
    "pageshow",
    "load",
    "click",
    "transitionend",
    "change",
  ])
    window.addEventListener(type, schedule, { passive: true });
  new ResizeObserver(schedule).observe(document.body);
  dialog.onclose = position;
  position();
})();
