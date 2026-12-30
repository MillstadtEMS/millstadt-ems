"use client";

import { useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy } from "pdfjs-dist";

// Keep the private document behind the authenticated route. The site's frame
// restrictions prevent embedding that route in an iframe, including same-site.
export function BudgetPreview({ url, onClose }: { url: string; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
  const [number, setNumber] = useState(1);
  const [error, setError] = useState(false);

  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    const controller = new AbortController();
    const { signal } = controller;
    let dispose: (() => void) | undefined;
    async function load() {
      const response = await fetch(url, { cache: "no-store", redirect: "error", signal });
      if (!response.ok || !response.headers.get("content-type")?.startsWith("application/pdf")) {
        throw new Error("Private document unavailable");
      }
      const [data, { getDocument }] = await Promise.all([
        response.arrayBuffer(),
        import("pdfjs-dist/legacy/build/pdf.mjs"),
        import("pdfjs-dist/legacy/build/pdf.worker.mjs"),
      ]);
      if (signal.aborted) return;
      const task = getDocument({ data, useWasm: false, isEvalSupported: false });
      dispose = () => { void task.destroy().catch(() => {}); };
      const document = await task.promise;
      if (!signal.aborted) setPdf(document);
    }
    load().catch(() => { if (!signal.aborted) setError(true); });
    return () => { controller.abort(); dispose?.(); element.close(); };
  }, [url]);

  useEffect(() => {
    if (!pdf) return;
    let stopped = false;
    let cancel: (() => void) | undefined;
    async function render(document: PDFDocumentProxy) {
      const page = await document.getPage(number);
      const target = canvas.current;
      if (stopped || !target) return;
      const natural = page.getViewport({ scale: 1 });
      const viewport = page.getViewport({ scale: Math.min(2, 2400 / Math.max(natural.width, natural.height)) });
      target.width = viewport.width;
      target.height = viewport.height;
      const task = page.render({ canvas: target, viewport });
      cancel = () => task.cancel();
      await task.promise;
    }
    render(pdf).catch(() => { if (!stopped) setError(true); });
    return () => { stopped = true; cancel?.(); };
  }, [pdf, number]);

  return (
    <dialog ref={dialog} onCancel={onClose} aria-label="Draft annual budget"
      className="m-auto w-[96vw] max-w-5xl max-h-[94dvh] bg-neutral-950 text-white backdrop:bg-black/90">
      <div className="sticky top-0 flex flex-wrap items-center gap-3 bg-neutral-900 p-3">
        <a href={url} target="_blank" rel="noopener noreferrer" className="mr-auto py-3 text-amber-300 underline">Open in New Tab ↗</a>
        <button type="button" className="min-h-11 px-3" onClick={onClose}>Close</button>
        {pdf && !error && (
          <div className="flex basis-full items-center justify-center gap-3">
            <button className="min-h-11 px-2 disabled:opacity-50" type="button" disabled={number <= 1} onClick={() => setNumber(n => Math.max(n - 1, 1))}>Previous</button>
            <span aria-live="polite">{number} / {pdf.numPages}</span>
            <button className="min-h-11 px-2 disabled:opacity-50" type="button" disabled={number >= pdf.numPages} onClick={() => setNumber(n => Math.min(n + 1, pdf.numPages))}>Next</button>
          </div>
        )}
      </div>
      {error && <p className="p-5" role="alert">Preview unavailable. Open the PDF in a new tab or close and try again.</p>}
      {!error && !pdf && <p className="p-5" role="status">Opening draft…</p>}
      <canvas hidden={!pdf || error} ref={canvas} aria-label={`Budget page ${number}`} className="mx-auto max-w-full" />
    </dialog>
  );
}
