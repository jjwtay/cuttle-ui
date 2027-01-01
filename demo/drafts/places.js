/** Made-up places for the draft. They are plain objects, as an app would hand them in. */

/** Numbers that are always the same, and look like chance. */
const chance = (seed) => {
  let state = seed;
  return () => {
    state = (state * 16_807) % 2_147_483_647;
    return state / 2_147_483_647;
  };
};
const FIRST =
  "Old New North South East West Upper Lower Little Great Silver Golden Quiet Windy Sunny Stone Iron Copper Maple Cedar".split(
    " ",
  );
const SECOND =
  "Harbor Mill Bridge Market Chapel Garden Tower Station Library Theater Fountain Bakery School Museum Dock Farm Orchard Lookout Spring Gate".split(
    " ",
  );
const COLORS = ["#2563eb", "#dc2626", "#059669", "#d97706", "#7c3aed", "#0891b2"];

const pins = (amount, { id, seed, name, color }) => {
  const next = chance(seed);
  return Array.from({ length: amount }, (_, at) => ({
    id: `${id}-${at + 1}`,
    kind: "pin",
    name: name(at),
    color: color ?? COLORS[Math.floor(next() * COLORS.length)],
    x: 0.04 + next() * 0.92,
    y: 0.05 + next() * 0.9,
  }));
};
const placeName = (at) => {
  const round = Math.floor(at / 400);
  const name = `${FIRST[(at * 7) % 20]} ${SECOND[Math.floor(at / 20) % 20]}`;
  return round === 0 ? name : `${name} ${round + 1}`;
};
const area = (name, color, x, y, r) => ({
  id: `area-${name.toLowerCase().replaceAll(" ", "-")}`,
  kind: "area",
  name,
  color,
  x,
  y,
  r,
});

/** What a server of the app would have. The tree only gets what the app has fetched. */
export const buoys = pins(1200, {
  id: "buoy",
  seed: 77,
  name: (at) => `Buoy ${at + 1}`,
  color: "#eab308",
});

export const places = [
  {
    id: "areas",
    kind: "folder",
    name: "Areas",
    children: [
      area("Harbor zone", "#60a5fa", 0.3, 0.4, 0.2),
      area("Old town", "#f87171", 0.43, 0.52, 0.2),
      area("City park", "#4ade80", 0.55, 0.38, 0.19),
      area("Airport", "#c084fc", 0.66, 0.55, 0.2),
      area("Industrial park", "#fbbf24", 0.5, 0.68, 0.17),
    ],
  },
  {
    id: "places",
    kind: "folder",
    name: "Places",
    children: [
      {
        id: "lighthouses",
        kind: "folder",
        name: "Lighthouses",
        children: pins(45, {
          id: "light",
          seed: 11,
          name: (at) => `Lighthouse ${at + 1}`,
          color: "#dc2626",
        }),
      },
      {
        id: "museums",
        kind: "folder",
        name: "Museums",
        children: pins(120, {
          id: "museum",
          seed: 23,
          name: (at) => `Museum ${at + 1}`,
          color: "#7c3aed",
        }),
      },
      ...pins(3198, { id: "place", seed: 5, name: placeName }),
    ],
  },
  { id: "buoys", kind: "feed", name: "Live buoys", total: buoys.length, children: [] },
];
