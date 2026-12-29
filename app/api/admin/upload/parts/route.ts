import { NextResponse } from "next/server";
import {
  buildKey,
  coverKey,
  isUploadKey,
  KEEP,
  MAX_BYTES,
  mediaBucket,
  PART_BYTES,
  publicUrl,
} from "@/lib/media-bucket";

export const runtime = "nodejs";

// Uploads on Cloudflare, in parts (see lib/media-bucket.ts). The admin login
// is checked in middleware.ts, as for every /api/admin route.
//
// POST { action: "start", name, type, size }           -> { key, uploadId, url, partBytes }
//      with { coverOf, coverSize } for a small picture of an earlier upload
// PUT  ?key=&uploadId=&part=1   body: that part's bytes -> { partNumber, etag }
// POST { action: "complete", key, uploadId, parts }
// POST { action: "abort", key, uploadId }

function fail(error: string, status: number) {
  return NextResponse.json({ error }, { status });
}

function r2Error(step: string, err: unknown) {
  return fail(`${step}: ${err instanceof Error ? err.message : String(err)}`, 502);
}

export async function PUT(req: Request) {
  const bucket = mediaBucket();
  if (!bucket) return fail("The MEDIA bucket is not connected.", 501);

  const { searchParams } = new URL(req.url);
  const key = searchParams.get("key") ?? "";
  const uploadId = searchParams.get("uploadId") ?? "";
  const part = Number(searchParams.get("part"));
  const maxPart = Math.ceil(MAX_BYTES / PART_BYTES);
  if (!isUploadKey(key) || !uploadId || !Number.isInteger(part) || part < 1 || part > maxPart) {
    return fail("bad_part", 400);
  }

  const body = await req.arrayBuffer();
  if (body.byteLength === 0 || body.byteLength > PART_BYTES) return fail("bad_part_size", 400);

  try {
    const done = await bucket.resumeMultipartUpload(key, uploadId).uploadPart(part, body);
    return NextResponse.json({ partNumber: done.partNumber, etag: done.etag });
  } catch (err) {
    return r2Error("part_failed", err);
  }
}

export async function POST(req: Request) {
  const bucket = mediaBucket();
  const publicBase = process.env.R2_PUBLIC_URL;
  if (!bucket || !publicBase) {
    return fail("Uploads need the MEDIA bucket and R2_PUBLIC_URL.", 501);
  }

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return fail("bad_json", 400);

  if (body.action === "start") {
    const size = Number(body.size);
    if (!(size > 0)) return fail("empty_file", 400);
    if (size > MAX_BYTES) return fail("file_too_large", 413);
    const key = body.coverOf
      ? coverKey(String(body.coverOf), String(body.coverSize))
      : buildKey(String(body.name ?? ""));
    if (!key) return fail("bad_cover", 400);
    try {
      const upload = await bucket.createMultipartUpload(key, {
        httpMetadata: {
          contentType: String(body.type || "application/octet-stream"),
          cacheControl: KEEP,
        },
      });
      return NextResponse.json({
        key,
        uploadId: upload.uploadId,
        url: publicUrl(publicBase, key),
        partBytes: PART_BYTES,
      });
    } catch (err) {
      return r2Error("start_failed", err);
    }
  }

  const key = String(body.key ?? "");
  const uploadId = String(body.uploadId ?? "");
  if (!isUploadKey(key) || !uploadId) return fail("bad_upload", 400);
  const upload = bucket.resumeMultipartUpload(key, uploadId);

  try {
    if (body.action === "abort") {
      await upload.abort();
      return NextResponse.json({ ok: true });
    }
    if (body.action === "complete" && Array.isArray(body.parts) && body.parts.length > 0) {
      const parts = (body.parts as { partNumber?: unknown; etag?: unknown }[])
        .map((p) => ({ partNumber: Number(p.partNumber), etag: String(p.etag ?? "") }))
        .sort((a, b) => a.partNumber - b.partNumber);
      await upload.complete(parts);
      return NextResponse.json({ ok: true });
    }
  } catch (err) {
    return r2Error("finish_failed", err);
  }
  return fail("bad_action", 400);
}
