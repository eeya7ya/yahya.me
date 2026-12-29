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
export type MediaBucket = {
  createMultipartUpload(
    key: string,
    options?: { httpMetadata?: { contentType?: string } },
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

/** True only for keys made by buildKey, so a request cannot name another object. */
export function isUploadKey(key: string): boolean {
  return /^\d{13}-[a-z0-9]{1,6}-[a-zA-Z0-9._-]{1,150}$/.test(key);
}

export function publicUrl(publicBase: string, key: string): string {
  return `${publicBase.replace(/\/+$/, "")}/${key}`;
}
