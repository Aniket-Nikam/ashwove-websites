import {
  areas,
  defaultService,
  services,
  shades,
  finishes,
  shapes,
  removal,
  type Area,
} from "./catalog";

export type Target = Area | "studio";
export type Look = { id: number; finish: number; shape: number };
export type Plan = {
  ids: number[];
  looks: Partial<Record<Target, Look>>;
  focus: Target;
  gel: Area[];
};
export const planKeys = [
  "service",
  "area",
  "gel",
  "shade",
  "finish",
  "shape",
  "hands",
  "feet",
  "studio",
];
const targets: Target[] = ["hands", "feet", "studio"];

// Each area has one service slot. Nail art already includes a manicure.
export function addService(plan: Plan, id: number): Plan {
  const item = services[id];
  if (!item) return plan;
  const area = item.area;
  const ids = plan.ids.slice();
  const index = ids.findIndex((n) => services[n].area === area);
  if (index < 0) ids.push(id);
  else ids[index] = id;
  const looks = { ...plan.looks };
  if (item.polish && !looks[area] && looks.studio) {
    looks[area] = looks.studio;
    delete looks.studio;
  }
  return { ...plan, ids, looks, focus: item.polish ? area : plan.focus };
}

export function removeService(plan: Plan, area: Area): Plan {
  const ids = plan.ids.filter((i) => services[i].area !== area);
  // Keep the area’s look for a later return. Only selected services enter the estimate.
  const next = ids.map((i) => services[i]).find((s) => s.polish);
  return {
    ...plan,
    ids,
    gel: plan.gel.filter((a) => a !== area),
    focus: plan.focus === area ? (next?.area ?? "studio") : plan.focus,
  };
}
export function withLook(plan: Plan, focus: Target, look?: Look): Plan {
  return { ...plan, focus, looks: { ...plan.looks, [focus]: look } };
}
function index(value: string | null, max: number, fallback = 0) {
  return value !== null && /^\d+$/.test(value) && Number(value) < max
    ? Number(value)
    : fallback;
}
function parseLook([shade, finish, shape]: (string | null)[]):
  | Look
  | undefined {
  const id = index(shade, shades.length, -1);
  if (id < 0) return;
  return {
    id,
    finish: index(finish, finishes.length),
    shape: index(shape, shapes.length),
  };
}

export function readPlan(): Plan {
  const q = new URLSearchParams(location.search);
  let plan: Plan = { ids: [], looks: {}, focus: "studio", gel: [] };
  const look = parseLook([q.get("shade"), q.get("finish"), q.get("shape")]);
  for (const value of q.getAll("service").flatMap((raw) => raw.split(","))) {
    plan = addService(plan, index(value, services.length, -1));
  }
  // Support original single-service and shade-only appointment links.
  if (
    !plan.ids.length &&
    look &&
    location.pathname === "/appointments" &&
    !q.has("area")
  )
    plan = addService(plan, defaultService);
  const available = plan.ids.map((i) => services[i].area);
  const focus = targets.find(
    (a) => a === q.get("area") && (a === "studio" || available.includes(a)),
  );
  plan.focus = focus ?? plan.focus;
  for (const area of targets) {
    const stored = q.get(area);
    if (stored) plan.looks[area] = parseLook(stored.split("."));
  }
  if (look) plan.looks[plan.focus] = look;
  const gel = q.get("gel")?.split(",") ?? [];
  plan.gel = available.filter((a) => areas[a].removal && gel.includes(a));
  return plan;
}

// Only service choices and colour indexes travel in links. Contact fields stay in React.
export function planLink(path: string, plan: Plan) {
  const url = new URL(path, location.origin);
  const q = url.searchParams;
  if (plan.ids.length) q.set("service", plan.ids.join(","));
  if (plan.gel.length) q.set("gel", plan.gel.join(","));
  if (plan.ids.length || plan.looks.studio) q.set("area", plan.focus);
  for (const target of targets) {
    const look = plan.looks[target];
    if (!look) continue;
    if (target === plan.focus) {
      q.set("shade", String(look.id));
      q.set("finish", String(look.finish));
      q.set("shape", String(look.shape));
    } else q.set(target, [look.id, look.finish, look.shape].join("."));
  }
  return url.pathname + url.search + url.hash;
}
export function writePlan(plan: Plan) {
  history.replaceState(
    history.state,
    "",
    planLink(location.pathname + location.hash, plan),
  );
  dispatchEvent(new Event("sample"));
}

export function estimate(plan: Plan) {
  const lines = plan.ids.map((id) => {
    const item = services[id],
      area = item.area;
    const extra = areas[area].removal && plan.gel.includes(area);
    const look = item.polish ? plan.looks[area] : undefined;
    return {
      id,
      item,
      area,
      extra,
      look,
      price: item.price + (extra ? removal.price : 0),
      minutes: item.time + (extra ? removal.time : 0),
    };
  });
  return {
    lines,
    total: lines.reduce((a, b) => a + b.price, 0),
    minutes: lines.reduce((a, b) => a + b.minutes, 0),
  };
}
