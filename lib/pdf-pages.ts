// Client-only. Opens a PDF for reading page by page (components/PdfPages.tsx).

import type { PDFDocumentProxy } from "pdfjs-dist";
import { loadPdfJs } from "./pdf-thumb";

const PART = 256 * 1024;

// The parts come through this site, so they need no CORS headers.
async function readPart(
  url: string,
  begin: number,
  end: number,
  triesLeft = 3,
): Promise<{ bytes: Uint8Array; total: number }> {
  try {
    const res = await fetch(`/api/pdf-proxy?url=${encodeURIComponent(url)}`, {
      headers: { Range: `bytes=${begin}-${end - 1}` },
    });
    const total = Number(res.headers.get("content-range")?.split("/")[1]);
    if (res.status !== 206 || !total) throw new Error(`pdf_part_failed (${res.status})`);
    return { bytes: new Uint8Array(await res.arrayBuffer()), total };
  } catch (err) {
    // A phone that changes network drops a request now and then.
    if (!triesLeft) throw err;
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return readPart(url, begin, end, triesLeft - 1);
  }
}

export async function openPdf(url: string): Promise<PDFDocumentProxy> {
  const [pdfjs, first] = await Promise.all([loadPdfJs(), readPart(url, 0, PART)]);
  const source = new pdfjs.PDFDataRangeTransport(first.total, first.bytes);
  const task = pdfjs.getDocument({
    range: source,
    rangeChunkSize: PART,
    disableAutoFetch: true,
    disableStream: true,
  });
  source.requestDataRange = (begin, end) => {
    readPart(url, begin, end).then(
      (part) => {
        // The reader may have been closed while this part was on its way.
        if (!task.destroyed) source.onDataRange(begin, part.bytes);
      },
      () => void task.destroy(),
    );
  };
  return task.promise;
}
