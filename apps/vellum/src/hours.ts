// Fictional preference windows, not live availability.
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
    { name: "Morning", start: "10 am", end: "12 pm" },
    { name: "Afternoon", start: "12 pm", end: "5 pm" },
    { name: "Evening", start: "5 pm", end: "8 pm" },
  ],
};
export const hours =
  studio.days[0] +
  "–" +
  studio.days.at(-1) +
  ", " +
  studio.windows[0].start +
  "–" +
  studio.windows.at(-1)!.end;
