/** The themes and color themes that the accessibility tests go through. */

export const THEMES: Readonly<Record<string, string>> = {
  "material-2": "material2",
  "material-3": "material3",
  bootstrap: "bootstrap",
  shadcn: "shadcn",
  fluent: "fluent",
  ios: "ios",
};

export const COLORS: readonly string[] = ["light", "dark", "vibrant"];

/** Every theme in every color theme. */
export const LOOKS: readonly (readonly [theme: string, color: string])[] = Object.keys(
  THEMES,
).flatMap((theme) => COLORS.map((color) => [theme, color] as const));

export const INTENTS: readonly string[] = [
  "neutral",
  "primary",
  "secondary",
  "success",
  "warning",
  "danger",
  "info",
];
