import { getCloudflareContext } from "@opennextjs/cloudflare";

/**
 * The R2 bucket as Cloudflare hands it to the Worker (the MEDIA binding in
 * wrangler.jsonc). It needs no keys. A request to a Worker can carry at most
 * 100 MB, so the admin sends files in parts and R2 joins them.
 */

type Part = { partNumber: number; etag: string };
type Upload = {
  uploadId: string;
  uploadPart(partNumber: number, value: ArrayBuffer): Promise<Part>;
  complete(parts: Part[]): Promise<unknown>;
  abort(): Promise<void>;
};
type StoredFile = {
  body: ReadableStream;
  size: number;
  httpEtag: string;
  httpMetadata?: { contentType?: string };
};
export type MediaBucket = {
  get(
    key: string,
    options?: { range?: { offset: number; length?: number } },
  ): Promise<StoredFile | null>;
  createMultipartUpload(
    key: string,
    options?: { httpMetadata?: { contentType?: string; cacheControl?: string } },
  ): Promise<Upload>;
  resumeMultipartUpload(key: string, uploadId: string): Upload;
};

/** The bucket when running on Cloudflare, otherwise null (for example `npm run dev`). */
export function mediaBucket(): MediaBucket | null {
  try {
    return (getCloudflareContext().env as { MEDIA?: MediaBucket }).MEDIA ?? null;
  } catch {
    return null;
  }
}

/** Size of each part. R2 wants equal parts of at least 5 MiB, except the last. */
export const PART_BYTES = 8 * 1024 * 1024;

export const MAX_BYTES = 500 * 1024 * 1024; // 500 MB

export function buildKey(name: string): string {
  // Keep the end of a long name, so the file extension survives.
  const safeName = name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-150) || "upload";
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safeName}`;
}

/** Every upload gets a new name, so browsers can keep the file for good. */
export const KEEP = "public, max-age=31536000, immutable";

/** The name of a small picture of `of` (see lib/media.ts), or null for a bad request. */
export function coverKey(of: string, size: string): string | null {
  return isUploadKey(of) && (size === "card" || size === "view") ? `${of}.${size}.webp` : null;
}

/** True only for keys made by buildKey or coverKey, so a request cannot name another object. */
export function isUploadKey(key: string): boolean {
  return /^\d{13}-[a-z0-9]{1,6}-[a-zA-Z0-9._-]{1,150}(\.(card|view)\.webp)?$/.test(key);
}

export function publicUrl(publicBase: string, key: string): string {
  return `${publicBase.replace(/\/+$/, "")}/${key}`;
}
