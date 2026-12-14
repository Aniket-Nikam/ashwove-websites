export const shades = [
  ["Rouge Sienne", "#a01019", "A fired-clay red, warm at the edges."],
  ["Poppy Silk", "#dc3523", "A clear orange red inspired by silk ribbon."],
  ["Carmine", "#750524", "A cool red with a trace of black cherry."],
  ["Oxblood", "#450f19", "A deep brown red, the colour of worn leather."],
  ["Mulberry", "#632540", "A violet stain like crushed berries."],
  ["Porcelain", "#f2dccf", "A milky ivory with a peach undertone."],
  [
    "Rice Paper",
    "#e1c5b4",
    "A translucent-looking beige inspired by handmade paper.",
  ],
  ["Ballet", "#d99d98", "A muted rose drawn from satin slippers."],
  ["Clay", "#aa6554", "A dry, pink terracotta."],
  ["Truffle", "#72483d", "A soft cocoa brown with a copper undertone."],
  ["Lichen", "#8a905e", "A yellow green softened with grey."],
  ["Cypress", "#234338", "Dark evergreen, like needles after rain."],
  ["Ink", "#1e2a49", "A blue black inspired by fountain pen ink."],
  ["Pewter", "#807675", "A smoke grey with a warm cast."],
  ["Aubergine", "#321a33", "An almost black plum with a violet undertone."],
];
export const finishes = ["Gloss", "Satin", "Pearl"];
export const shapes = ["Almond", "Oval", "Square"];

export const areas = {
  hands: { label: "Hands", shape: true, removal: true },
  feet: { label: "Feet", shape: false, removal: true },
  brows: { label: "Brows", shape: false, removal: false },
};
export type Area = keyof typeof areas;
export type Service = {
  group: string;
  name: string;
  area: Area;
  polish: boolean;
  price: number;
  time: number;
  detail: string;
};
export const removal = { name: "Gel removal", time: 20, price: 15 };
export const services: Service[] = [
  {
    group: "Manicures",
    name: "Bare manicure",
    area: "hands",
    polish: false,
    time: 35,
    price: 42,
    detail: "Shape, cuticle care, a soft buff and oil. No polish.",
  },
  {
    group: "Manicures",
    name: "Lacquer manicure",
    area: "hands",
    polish: true,
    time: 50,
    price: 58,
    detail:
      "Natural nail care with two coats of air-dry colour. Allow extra drying time.",
  },
  {
    group: "Manicures",
    name: "Gel manicure",
    area: "hands",
    polish: true,
    time: 65,
    price: 78,
    detail: "A fine layer of lamp-cured colour over your natural nails.",
  },
  {
    group: "Pedicures",
    name: "Lacquer pedicure",
    area: "feet",
    polish: true,
    time: 60,
    price: 72,
    detail: "A warm soak, shaping, sole care and lacquer. Bring open shoes.",
  },
  {
    group: "Pedicures",
    name: "Gel pedicure",
    area: "feet",
    polish: true,
    time: 75,
    price: 92,
    detail:
      "The same foot care with a lamp-cured finish, ready for closed shoes.",
  },
  {
    group: "Nail art",
    name: "Fine lines",
    area: "hands",
    polish: true,
    time: 85,
    price: 105,
    detail:
      "A gel manicure with fine tips or a hand-painted accent on two nails.",
  },
  {
    group: "Nail art",
    name: "Full composition",
    area: "hands",
    polish: true,
    time: 110,
    price: 145,
    detail:
      "A gel manicure with a bespoke design across ten nails. Bring a reference.",
  },
  {
    group: "Beauty",
    name: "Brow shaping",
    area: "brows",
    polish: false,
    time: 25,
    price: 34,
    detail:
      "A consultation on line and fullness, followed by tweezing and a trim.",
  },
  {
    group: "Beauty",
    name: "Brow shape & tint",
    area: "brows",
    polish: false,
    time: 45,
    price: 54,
    detail:
      "Shaping followed by a custom tint. A separate patch test is required beforehand.",
  },
];
export const groups = [...new Set(services.map((x) => x.group))];

export const defaultService = services.findIndex((s) => s.polish);
