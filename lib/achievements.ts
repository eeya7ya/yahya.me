import { fileUrl, parseMedia, type MediaItem } from "./media";
import type { AchievementRow } from "./schema";

export type AchievementMedia = MediaItem;

export function parseAchievementMedia(row: AchievementRow): AchievementMedia[] {
  const items = parseMedia(row.media);
  if (items.length === 0) {
    // Entries from before the media list have one video and/or one image.
    if (row.videoUrl) items.push({ url: fileUrl(row.videoUrl), type: "video" });
    if (row.imageUrl) items.push({ url: fileUrl(row.imageUrl), type: "image" });
  }
  return items;
}
