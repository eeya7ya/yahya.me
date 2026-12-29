import { parseMedia, type MediaItem } from "./media";
import type { ProjectRow } from "./schema";

export type ProjectMedia = MediaItem;

export function parseProjectMedia(row: ProjectRow): ProjectMedia[] {
  return parseMedia(row.media);
}
