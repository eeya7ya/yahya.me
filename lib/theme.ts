/**
 * The look a visitor chose: one of six colours (app/themes.css), light or dark.
 * It is kept in a cookie, so that the server already sends the page in it.
 */

export const THEMES = [
  { id: "orange", en: "Orange", ar: "برتقالي" },
  { id: "blue", en: "Blue", ar: "أزرق" },
  { id: "green", en: "Green", ar: "أخضر" },
  { id: "red", en: "Red", ar: "أحمر" },
  { id: "violet", en: "Violet", ar: "بنفسجي" },
  { id: "graphite", en: "Graphite", ar: "رمادي" },
] as const;

export const MODES = [
  { id: "light", en: "Light", ar: "فاتح" },
  { id: "dark", en: "Dark", ar: "داكن" },
] as const;

export type Look = {
  theme: (typeof THEMES)[number]["id"];
  mode: (typeof MODES)[number]["id"];
};

export const LOOK_COOKIE = "theme";

/** Reads "blue.dark". Anything missing or unknown becomes the original look. */
export function parseLook(raw: string | null | undefined): Look {
  const [theme, mode] = (raw ?? "").split(".");
  return {
    theme: THEMES.find((t) => t.id === theme)?.id ?? "orange",
    mode: mode === "dark" ? "dark" : "light",
  };
}

export function lookCookie({ theme, mode }: Look): string {
  return `${LOOK_COOKIE}=${theme}.${mode}; path=/; max-age=31536000; samesite=lax`;
}
