import { parseAchievementMedia } from "./achievements";
import type { Lang } from "./i18n";
import { pictures, type MediaItem } from "./media";
import { byField, countProjects, fieldCover, largestField } from "./projects";
import type { AchievementRow, ProjectRow, RoadmapRow } from "./schema";

/** One of the ways on from the about page, told by what the site holds now. */
export type StoryDoor = {
  page: "roadmap" | "achievements" | "projects";
  line: string;
  media?: MediaItem;
  /** Written on the plate when it has no picture. */
  plate: string;
};

/** "5 محطات": one, two, three to ten, and more than ten each have their own form. */
function countAr(n: number, one: string, two: string, few: string, many: string) {
  return n === 1 ? one : n === 2 ? two : `${n} ${n <= 10 ? few : many}`;
}

export function storyDoors(
  roadmap: RoadmapRow[],
  achievements: AchievementRow[],
  projects: ProjectRow[],
  lang: Lang,
): StoryDoor[] {
  const ar = lang === "ar";
  const doors: StoryDoor[] = [];

  if (roadmap.length) {
    const n = roadmap.length;
    const now = roadmap[n - 1];
    const years = roadmap.flatMap((r) => r.year.match(/\d{4}/) ?? []).sort();
    const stops = ar
      ? countAr(n, "محطة واحدة", "محطتان", "محطات", "محطة")
      : n === 1 ? "1 stop" : `${n} stops`;
    doors.push({
      page: "roadmap",
      line: years.length ? `${stops} ${ar ? "منذ" : "since"} ${years[0]}` : stops,
      // Only the role: what follows the first bar are its details.
      plate: ((ar ? now.titleAr || now.titleEn : now.titleEn || now.titleAr) ?? "").split("|")[0].trim(),
    });
  }

  if (achievements.length) {
    const n = achievements.length;
    const newest = achievements.findLast((a) => {
      const first = parseAchievementMedia(a)[0];
      return first && pictures(first, "card").length > 0;
    });
    doors.push({
      page: "achievements",
      line: ar
        ? countAr(n, "شهادة واحدة", "شهادتان", "شهادات", "شهادة")
        : n === 1 ? "1 certificate" : `${n} certificates`,
      media: newest && parseAchievementMedia(newest)[0],
      plate: "",
    });
  }

  if (projects.length) {
    const fields = byField(projects, lang);
    const n = fields.length;
    const count = countProjects(projects.length, lang);
    doors.push({
      page: "projects",
      line: ar
        ? `${count} في ${countAr(n, "مجال واحد", "مجالين", "مجالات", "مجالاً")}`
        : `${count} in ${n === 1 ? "1 field" : `${n} fields`}`,
      media: fieldCover(largestField(fields)),
      plate: "",
    });
  }
  return doors;
}

/** The first sentence of a text, and what follows it. */
export function firstSentence(text: string): [string, string] {
  const m = text.trim().match(/^([\s\S]{30,260}?[.!?؟])\s+([\s\S]+)$/);
  return m ? [m[1], m[2]] : [text.trim(), ""];
}
