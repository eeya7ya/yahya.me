"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { PDFDocumentProxy, RenderTask } from "pdfjs-dist";
import MediaImage from "@/components/MediaImage";

/**
 * Shows a PDF as a scrolling column of pages and loads only the pages being
 * read. A browser's own viewer downloads the whole file first, and phones have
 * none. The first page is there at once, as its stored picture.
 */
export default function PdfPages({
  url,
  title,
  cover,
}: {
  url: string;
  title: string;
  cover: string[];
}) {
  const box = useRef<HTMLDivElement>(null);
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [ratio, setRatio] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    let opened: PDFDocumentProxy | null = null;
    (async () => {
      const { openPdf } = await import("@/lib/pdf-pages");
      opened = await openPdf(url);
      const view = (await opened.getPage(1)).getViewport({ scale: 1 });
      if (!alive) return;
      setRatio(view.width / view.height);
      setDoc(opened);
    })()
      .catch(() => alive && setFailed(true))
      .finally(() => {
        if (!alive) void opened?.destroy();
      });
    return () => {
      alive = false;
      void opened?.destroy();
    };
  }, [url]);

  const firstPage = <MediaImage sources={cover} alt={title} className="block w-full" />;

  if (failed) {
    return (
      <>
        <iframe
          src={url}
          title={title}
          loading="lazy"
          className="hidden md:block h-[75vh] w-[90vw] max-w-5xl rounded-lg bg-white"
        />
        <div className="md:hidden w-[90vw] rounded-lg overflow-hidden bg-white">{firstPage}</div>
      </>
    );
  }

  return (
    <div
      ref={box}
      tabIndex={0}
      dir="ltr"
      role="group"
      aria-label={title}
      aria-busy={!doc}
      className="h-[75vh] w-[90vw] max-w-5xl overflow-y-auto overscroll-contain rounded-lg bg-neutral-700 outline-none focus-visible:ring-2 focus-visible:ring-white"
    >
      {Array.from({ length: doc?.numPages ?? 1 }, (_, i) => (
        <PdfPage key={i} doc={doc} number={i + 1} ratio={ratio} box={box}>
          {i === 0 ? firstPage : null}
        </PdfPage>
      ))}
    </div>
  );
}

function PdfPage({
  doc,
  number,
  ratio,
  box,
  children,
}: {
  doc: PDFDocumentProxy | null;
  number: number;
  /** Width / height of the first page, until this page's own is known. */
  ratio: number | null;
  box: React.RefObject<HTMLDivElement | null>;
  children: ReactNode;
}) {
  const slot = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [own, setOwn] = useState<number | null>(null);
  const [drawn, setDrawn] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);

  // Draw a page when it comes within one screen of view, and drop it again
  // after that, so a 300-page file does not fill the phone's memory.
  useEffect(() => {
    if (!slot.current) return;
    const io = new IntersectionObserver((e) => setNear(e[e.length - 1].isIntersecting), {
      root: box.current,
      rootMargin: "100% 0px",
    });
    io.observe(slot.current);
    return () => io.disconnect();
  }, [box]);

  useEffect(() => {
    if (!doc || !near) return;
    let alive = true;
    let task: RenderTask | null = null;
    (async () => {
      const page = await doc.getPage(number);
      const target = canvas.current;
      const context = target?.getContext("2d");
      if (!alive || !target || !context || !slot.current) return;
      const size = page.getViewport({ scale: 1 });
      setOwn(size.width / size.height);
      const sharpness = Math.min(window.devicePixelRatio || 1, 2);
      const viewport = page.getViewport({
        scale: (slot.current.clientWidth * sharpness) / size.width,
      });
      target.width = Math.round(viewport.width);
      target.height = Math.round(viewport.height);
      task = page.render({ canvasContext: context, viewport });
      await task.promise;
      if (alive) setDrawn(true);
    })().catch(() => {
      // Stopped because the page left the screen, or this one page is damaged.
    });
    return () => {
      alive = false;
      task?.cancel();
      setDrawn(false);
    };
  }, [doc, near, number]);

  const shape = own ?? ratio;
  return (
    <div
      ref={slot}
      className="relative mb-2 last:mb-0 w-full overflow-hidden bg-white"
      style={shape ? { aspectRatio: shape } : undefined}
    >
      {children}
      {near && doc && (
        <canvas
          ref={canvas}
          className={`absolute inset-0 size-full ${drawn ? "" : "opacity-0"}`}
        />
      )}
      {!drawn && !children && (
        <span className="absolute inset-0 grid place-items-center text-sm text-neutral-400">
          {number}
        </span>
      )}
    </div>
  );
}
