/**
 * Where visitors load photos, videos and PDFs from, and which size of them.
 *
 * Every upload has two small pictures stored next to it: `<file>.card.webp`
 * (900 px wide, for cards) and `<file>.view.webp` (1800 px, full screen). For
 * a PDF they show its first page, for a video one frame. The admin makes them
 * on upload (lib/covers.ts).
 */

export type MediaItem = {
  url: string;
  type: "image" | "video" | "pdf";
  caption?: string;
  thumbUrl?: string;
};

export type CoverSize = "card" | "view";

/** Cloudflare's cache in front of the R2 bucket. */
export const FILES_URL = "https://files.yahyakhaled.com";
/** The bucket's own address: limited in speed, not cached. Older entries still name it. */
const BUCKET_URL = "https://pub-b11fe7b94aad48758f779a5d1de01441.r2.dev";

/** PDFs that also have a smaller copy, `<file>.light.pdf`, with the same pages. */
const LIGHT_PDFS = new Set([
  "1779376780148-zi5tln-Protection-1.pdf",
  "1779377060754-ut90tn-Protection-2_MU.pdf",
  "1779377508509-jo4on2-Planning.pdf",
  "1779554416053-ssf3m9-Machine-2.pdf",
  "1779554755013-4do9xq-C.pdf",
  "1780770280530-6thl35-Brown_Book_CS.pdf",
]);

export function isPdfUrl(url: string): boolean {
  return /\.pdf(\?|#|$)/i.test(url);
}

/** The address to load a file from. Links to other sites come back unchanged. */
export function fileUrl(url: string): string {
  const moved = url.startsWith(`${BUCKET_URL}/`) ? FILES_URL + url.slice(BUCKET_URL.length) : url;
  const key = fileKey(moved);
  return key && LIGHT_PDFS.has(key) ? `${moved}.light.pdf` : moved;
}

/** A file's name in the bucket, or null when it is stored somewhere else. */
export function fileKey(url: string): string | null {
  for (const base of [FILES_URL, BUCKET_URL]) {
    if (url.startsWith(`${base}/`)) return url.slice(base.length + 1) || null;
  }
  return null;
}

export function coverUrl(url: string, size: CoverSize): string | null {
  if (url === "/profile.png") return "/profile-cutout.webp";
  const key = fileKey(url);
  return key ? `${FILES_URL}/${key.replace(/\.light\.pdf$/, "")}.${size}.webp` : null;
}

/** Pictures to try for an item, best first. Empty when it has none. */
export function pictures(m: MediaItem, size: CoverSize): string[] {
  const own = m.type === "image" ? m.url : m.thumbUrl;
  return [coverUrl(m.url, size), own].filter((u): u is string => Boolean(u));
}

function cleanItem(m: unknown): MediaItem | null {
  if (!m || typeof m !== "object") return null;
  const item = m as Record<string, unknown>;
  const url = typeof item.url === "string" ? item.url.trim() : "";
  if (!url) return null;
  const type =
    isPdfUrl(url) || item.type === "pdf" ? "pdf" : item.type === "video" ? "video" : "image";
  const out: MediaItem = { url, type };
  if (typeof item.caption === "string" && item.caption.trim()) out.caption = item.caption;
  if (typeof item.thumbUrl === "string" && item.thumbUrl) out.thumbUrl = item.thumbUrl;
  return out;
}

function cleanList(input: unknown): MediaItem[] {
  let list = input;
  if (typeof input === "string") {
    try {
      list = JSON.parse(input);
    } catch {
      return [];
    }
  }
  return Array.isArray(list) ? list.map(cleanItem).filter((m): m is MediaItem => m !== null) : [];
}

/** For saving: what the admin sent, checked, as the text kept in the database. */
export function serializeMedia(input: unknown): string {
  return JSON.stringify(cleanList(input));
}

/** For showing: what the database holds, with the addresses visitors load from. */
export function parseMedia(raw: string | null | undefined): MediaItem[] {
  return cleanList(raw).map((m) => ({
    ...m,
    url: fileUrl(m.url),
    thumbUrl: m.thumbUrl && fileUrl(m.thumbUrl),
  }));
}
