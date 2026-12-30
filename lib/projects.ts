import { parseMedia, type MediaItem } from "./media";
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

/** The projects by field, in alphabetical order, those without a field last. */
export function byField(items: ProjectRow[], lang: Lang): Field[] {
  const groups = new Map<string, ProjectRow[]>();
  for (const row of items) {
    const name = row.field?.trim() ?? "";
    groups.set(name, [...(groups.get(name) ?? []), row]);
  }
  return [...groups]
    .sort(([a], [b]) => (a === "" ? 1 : b === "" ? -1 : a.localeCompare(b)))
    .map(([name, rows]) => ({
      name: name || (lang === "ar" ? "عام" : "General"),
      id: name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "general",
      items: rows,
    }));
}

export function countProjects(n: number, lang: Lang): string {
  if (lang === "en") return n === 1 ? "1 project" : `${n} projects`;
  if (n === 1) return "مشروع واحد";
  if (n === 2) return "مشروعان";
  return n <= 10 ? `${n} مشاريع` : `${n} مشروعاً`;
}
