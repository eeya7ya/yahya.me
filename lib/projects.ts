import { parseMedia, pictures, type MediaItem } from "./media";
import type { Lang } from "./i18n";
import type { ProjectRow } from "./schema";

export type ProjectMedia = MediaItem;

export function parseProjectMedia(row: ProjectRow): ProjectMedia[] {
  return parseMedia(row.media);
}

export type Field = {
  name: string;
  /** Its place on the projects page: /projects#<id> */
  id: string;
  items: ProjectRow[];
};

/** What he mainly does. It comes first and is open at first. */
export const MAIN_FIELD = "Power System Protection and Studies";

/** The projects by field: the main one, then by alphabet, those without a field last. */
export function byField(items: ProjectRow[], lang: Lang): Field[] {
  const groups = new Map<string, ProjectRow[]>();
  for (const row of items) {
    const name = row.field?.trim() ?? "";
    groups.set(name, [...(groups.get(name) ?? []), row]);
  }
  const place = (name: string) => (name === MAIN_FIELD ? 0 : name ? 1 : 2);
  return [...groups]
    .sort(([a], [b]) => place(a) - place(b) || a.localeCompare(b))
    .map(([name, rows]) => ({
      name: name || (lang === "ar" ? "عام" : "General"),
      id: name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "general",
      items: rows,
    }));
}

export function projectTitle(row: ProjectRow, lang: Lang): string {
  return ((lang === "ar" ? row.titleAr || row.titleEn : row.titleEn || row.titleAr) ?? "").trim();
}

/** The picture of a field: of its newest project that has one. */
export function fieldCover(field: Field): ProjectMedia | undefined {
  return field.items.map((p) => parseProjectMedia(p)[0]).findLast((m) => m && pictures(m, "card").length > 0);
}

export function countProjects(n: number, lang: Lang): string {
  if (lang === "en") return n === 1 ? "1 project" : `${n} projects`;
  if (n === 1) return "مشروع واحد";
  if (n === 2) return "مشروعان";
  return n <= 10 ? `${n} مشاريع` : `${n} مشروعاً`;
}
