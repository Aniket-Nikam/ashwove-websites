// Fictional preference windows in local studio time, not live availability.
export const studio = {
  days: [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ],
  windows: [
    { name: "Morning", start: 10, end: 12 },
    { name: "Afternoon", start: 12, end: 17 },
    { name: "Evening", start: 17, end: 20 },
  ],
};
const opens = studio.windows[0].start * 60,
  closes = studio.windows.at(-1)!.end * 60;
function clock(minutes: number) {
  const h = Math.floor(minutes / 60),
    m = minutes % 60;
  return (
    String(h % 12 || 12) +
    (m ? ":" + String(m).padStart(2, "0") : "") +
    (h < 12 ? " am" : " pm")
  );
}
export const hours =
  studio.days[0] +
  "–" +
  studio.days.at(-1) +
  ", " +
  clock(opens) +
  "–" +
  clock(closes);
export function startRange(name: string, duration: number) {
  const period = studio.windows.find((w) => w.name === name);
  const first = period ? period.start * 60 : opens;
  const last = Math.min(period ? period.end * 60 : closes, closes - duration);
  if (last < first) return "";
  return first === last ? clock(first) : clock(first) + "–" + clock(last);
}
