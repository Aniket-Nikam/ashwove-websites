import "@fontsource/anton/latin-400.css";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "./style.css";
import { chapters as C, finishes as F } from "./chapters";
const $ = (s) => document.querySelector(s),
  body = document.body,
  menu = $("#menu"),
  options = $("#options"),
  form = $("form"),
  motion = matchMedia("(prefers-reduced-motion: reduce)");
let index = -1,
  finish = 0,
  last = 0,
  render = () => {},
  skip = motion.matches || scrollY > 0;
const num = (i) => String(i).padStart(2, "0");
const systems = [
  "",
  "Engine",
  "Exhaust",
  "Forks",
  "Brakes",
  "Drive",
  "Tyres",
  "Electrics",
  "Body",
];
const rail = $("#rail");
rail.innerHTML = systems
  .slice(1)
  .map(
    (s, j) =>
      '<button data-go="' +
      (j + 1) +
      '"><small>' +
      num(j + 1) +
      "</small>" +
      s +
      "</button>",
  )
  .join("");
const dial = $("#dial");
dial.addEventListener("input", () => (dial.dataset.manual = "yes"));
const dots = C.slice(1, 9).map(([name], j) => {
  const b = document.createElement("button");
  b.dataset.go = j + 1;
  b.textContent = num(j + 1);
  b.setAttribute("aria-label", name);
  b.title = systems[j + 1];
  b.dataset.system = systems[j + 1];
  $("#dots").append(b);
  return b;
});
menu.innerHTML = C.map(
  ([name], i) =>
    '<button data-go="' + i + '">' + num(i) + "　" + name + "</button>",
).join("");
options.innerHTML =
  F.map(
    ([name, color]) =>
      '<button style="--swatch:' +
      color +
      '" aria-label="' +
      name +
      '"></button>',
  ).join("") + "<div></div>";
function summary() {
  $("#summary").textContent = F[finish][0] + "　/　" + C[last][0];
}
function select(i) {
  finish = i;
  body.style.setProperty("--paint", F[i][1]);
  options.lastChild.textContent = F[i][0];
  F.forEach((_, j) =>
    options.children[j].setAttribute("aria-pressed", j === i),
  );
  summary();
  render();
}
F.forEach((_, i) => (options.children[i].onclick = () => select(i)));
select(0);
function toggle(show) {
  menu.hidden = !show;
  $("#contents").setAttribute("aria-expanded", show);
}
function dismiss() {
  skip = true;
  $("#intro").hidden = true;
  render();
}
$("#skip").onclick = dismiss;
$("#contents").onclick = () => toggle(menu.hidden);
function change(i) {
  if (i === index) return;
  if (i > 0) dismiss();
  index = i;
  body.dataset.page = i;
  body.classList.toggle("plate", [4, 7, 9].includes(i));
  body.classList.toggle("right", [2, 5, 7].includes(i));
  body.classList.toggle("reading", i >= 1 && i <= 8);
  for (const b of rail.children)
    b.setAttribute("aria-current", +b.dataset.go === i);
  $("#fig").textContent =
    [
      "",
      "燃焼",
      "排気",
      "操舵",
      "制動",
      "駆動",
      "接地",
      "電装",
      "造形",
      "分解",
      "塗装",
    ][i] || "";
  $("#adjust").hidden = ![1, 4, 5, 9].includes(i);
  $("#adjust span").textContent =
    {
      1: "Turn crank",
      4: "Separate brake",
      5: "Turn rear wheel",
      9: "Separate lens",
    }[i] || "";
  dial.dataset.manual = "no";
  if (!motion.matches) {
    for (const el of [$("#copy"), $("#shop"), $("#order")]) {
      el.getAnimations().forEach((a) => a.cancel());
      el.animate(
        [
          { opacity: 0, clipPath: "inset(0 0 100% 0)" },
          { opacity: 1, clipPath: "inset(0 0 0 0)" },
        ],
        {
          duration: 520,
          delay: 120,
          fill: "backwards",
          easing: "cubic-bezier(.2,.72,.2,1)",
        },
      );
    }
  }
  if (i >= 1 && i <= 9) last = i;
  $("#number").textContent =
    num(i) +
    "　/　" +
    (i === 9
      ? "分解図　 EXPLODED VIEW"
      : i === 10
        ? "塗装　 PAINT"
        : "機構　 MECHANISM");
  $("#copy h2").textContent = C[i][0];
  if (!motion.matches && i > 0 && i < 11)
    $("#copy h2").animate(
      [
        { opacity: 0, transform: "translateY(12px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 420 },
    );
  $("#copy p").textContent = C[i][8] || "";
  $("#copy").hidden = i < 1 || i > 10;
  options.hidden = i !== 10;
  $("#cover").hidden = i !== 0;
  $("#dots").hidden = i !== 0;
  $("#shop").hidden = i !== 11;
  $("#order").hidden = i !== 12;
  $("#prev").disabled = i === 0;
  $("#next").textContent =
    i === 12
      ? "Return ↑"
      : i === 0
        ? "Inspect ↓"
        : i === 11
          ? "Enquire ↓"
          : "Next ↓";
  $("#service").textContent =
    i === 10 ? "Use this finish ↗" : "Request service ↗";
  for (let b of menu.children)
    b.setAttribute("aria-current", +b.dataset.go === i);
  summary();
  render();
}
function go(i) {
  toggle(false);
  dismiss();
  i = Math.max(0, Math.min(12, i));
  scrollTo(0, innerHeight * i);
  change(i);
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-go]");
  if (b) go(+b.dataset.go);
  else if (!e.target.closest("#contents")) toggle(false);
});
$("#service").onclick = () => {
  form.elements.Service.selectedIndex = C[index][7];
  go(12);
};
$("#next").onclick = () => go(index === 12 ? 0 : index + 1);
$("#prev").onclick = () => go(index - 1);
addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    toggle(false);
    dismiss();
    return;
  }
  if (
    e.target.closest("input,textarea,select") ||
    e.altKey ||
    e.ctrlKey ||
    e.metaKey
  )
    return;
  const n = {
    ArrowLeft: index - 1,
    ArrowRight: index + 1,
    ArrowDown: index + 1,
    ArrowUp: index - 1,
    Home: 0,
    End: 12,
  }[e.key];
  if (n !== undefined) {
    e.preventDefault();
    go(n);
  }
});
form.onsubmit = (e) => {
  e.preventDefault();
  const field = form.elements.Brief;
  if (!field.value.trim()) {
    field.setCustomValidity("Describe the work");
    field.reportValidity();
    field.oninput = () => field.setCustomValidity("");
    return;
  }
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob(
      [
        "KŌDO MOTORWORKS\n" +
          $("#summary").textContent +
          "\n" +
          Array.from(new FormData(form), (p) => p.join(" — ")).join("\n"),
      ],
      { type: "text/plain" },
    ),
  );
  link.download = "Kodo-build.txt";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 5000);
  $("form [role=status]").textContent = "Download requested. Nothing was sent.";
};
function size() {
  body.style.height = 13 * innerHeight + "px";
  if (index >= 0) scrollTo(0, index * innerHeight);
}
size();
onscroll = () =>
  change(Math.min(12, Math.max(0, Math.round(scrollY / innerHeight))));
onscroll();
addEventListener("resize", size);
if (skip) dismiss();
function failed() {
  dismiss();
  body.classList.add("failed");
  $("#error").hidden = false;
}
import("./studio")
  .then((m) =>
    m.start({
      C,
      F,
      dots,
      motion,
      get: () => ({ index, finish, skip }),
      dismiss,
      failed,
      go,
    }),
  )
  .then((f) => {
    render = f;
    render();
  })
  .catch((e) => {
    console.error(e);
    failed();
  });
import "./edition.css";
