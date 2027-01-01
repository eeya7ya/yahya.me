import type { Lang } from "./i18n";
import { FILES_URL, fileKey } from "./media";

// A downloadable résumé entry. The file itself lives wherever the admin
// upload stored it (Cloudflare R2) — we only keep the public URL + labels.
// Managed from the admin panel ("Content" tab → "Résumés"), persisted in
// site settings. Order reflects the primary focus: protection first, then
// light current and networking, then AI applications.
export type Resume = {
  labelEn: string;
  labelAr: string;
  url: string;
};

/** The CVs of January 2027. */
export const defaultResumes: Resume[] = [
  {
    labelEn: "Protection and Studies",
    labelAr: "الوقاية ودراسات أنظمة القوى",
    url: `${FILES_URL}/1798815830521-yta6ns-Yahya_Khaled_Fraj_CV_Protection_and_Studies.pdf`,
  },
  {
    labelEn: "Light Current and Networking",
    labelAr: "التيار الخفيف والشبكات",
    url: `${FILES_URL}/1798815074873-t2jc38-Yahya_Khaled_Fraj_CV_Light_Current_and_Networking.pdf`,
  },
  {
    labelEn: "AI Applications",
    labelAr: "تطبيقات الذكاء الاصطناعي",
    url: `${FILES_URL}/1798815076043-9ub7yj-Yahya_Khaled_Fraj_CV_AI_Applications.pdf`,
  },
];

/** The CVs of June 2026, which the ones above replace. */
const REPLACED = new Set([
  "1782069641653-e6ona2-Eng-YahyaKhaked_ProtectionEngineer.pdf",
  "1782069803919-0zjy7x-Eng-YahyaKhaked__ELV.pdf",
]);

/**
 * The saved list, or `defaultResumes` while every file in it is a replaced one.
 * So the new CVs need no change in the database, and the first upload or save
 * in the admin decides again.
 */
export function currentResumes(saved: Resume[]): Resume[] {
  const files = saved.filter((r) => r.url.trim());
  const outdated = files.length > 0 && files.every((r) => REPLACED.has(fileKey(r.url.trim()) ?? ""));
  return outdated ? defaultResumes.map((r) => ({ ...r })) : saved;
}

export function resumeLabel(r: Resume, lang: Lang): string {
  return lang === "ar" ? r.labelAr : r.labelEn;
}
