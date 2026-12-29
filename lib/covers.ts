// Client-only. Makes the small pictures of an upload in the admin's browser
// (what they are for: lib/media.ts).

import type { CoverSize } from "./media";

const WIDTHS: Record<CoverSize, number> = { card: 900, view: 1800 };

/** The two pictures, or null for a file that has none, such as a text file. */
export async function makeCovers(file: File): Promise<Record<CoverSize, Blob> | null> {
  let picture: ImageBitmap;
  if (file.type.startsWith("image/")) {
    picture = await createImageBitmap(file);
  } else if (file.type === "application/pdf" || /\.pdf$/i.test(file.name)) {
    const { renderPdfFirstPageToJpeg } = await import("./pdf-thumb");
    picture = await createImageBitmap(
      await renderPdfFirstPageToJpeg(file, { width: WIDTHS.view, quality: 0.95 }),
    );
  } else if (file.type.startsWith("video/")) {
    picture = await videoFrame(file);
  } else {
    return null;
  }
  return { card: await shrink(picture, WIDTHS.card), view: await shrink(picture, WIDTHS.view) };
}

async function shrink(picture: ImageBitmap, maxWidth: number): Promise<Blob> {
  const scale = Math.min(1, maxWidth / picture.width);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(picture.width * scale);
  canvas.height = Math.round(picture.height * scale);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("canvas 2d context unavailable");
  context.imageSmoothingQuality = "high";
  context.drawImage(picture, 0, 0, canvas.width, canvas.height);

  const save = (type: string) =>
    new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.82));
  // Safari cannot write WebP and hands back a large PNG. Use JPEG there: the
  // browser goes by the stored type, not by the .webp in the name.
  const webp = await save("image/webp");
  const blob = webp?.type === "image/webp" ? webp : await save("image/jpeg");
  if (!blob) throw new Error("could not make the small picture");
  return blob;
}

/** A frame a little way in: the first second of these clips is dark. */
async function videoFrame(file: File): Promise<ImageBitmap> {
  const url = URL.createObjectURL(file);
  try {
    const video = document.createElement("video");
    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";
    const on = (event: string) =>
      new Promise<void>((resolve, reject) => {
        video.addEventListener(event, () => resolve(), { once: true });
        video.addEventListener("error", () => reject(new Error("video not readable")), { once: true });
      });
    const ready = on("loadeddata");
    video.src = url;
    await ready;
    const length = Number.isFinite(video.duration) ? video.duration : 0;
    const there = on("seeked");
    video.currentTime = Math.min(Math.max(length * 0.2, 2), 5, Math.max(length - 0.05, 0));
    await there;
    return await createImageBitmap(video);
  } finally {
    URL.revokeObjectURL(url);
  }
}
