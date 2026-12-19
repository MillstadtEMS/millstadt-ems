// Continuous viewer for the same March 2026 edition as the District 39 phone.
// Uses the phone's own bounded-range PDF.js build and its single, per-origin
// copy. Never uploads a user's file or writes one without explicit opt-in.
const READER = "/games/street-shift/protocols/reader.js";
const FILE_SIZE = 95260405,
  PAGE_COUNT = 702,
  CHUNK = 1024 * 1024;
const STORAGE_KEY = "8d7fb1fecdf3bfbdd9fc8b37b939358e16d0983fb40f79213fb30b4a56f59b8e";
const CHUNK_DIGEST = "53a0ec2c211d295e0076955427932cae9e5d305132aa0cf425944c4026c36766";

function check(signal) {
  if (signal?.aborted) throw new DOMException("Reader closed", "AbortError");
}
function deviceCopy(blob) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("street-shift-protocols", 1);
    let blocked = false;
    request.onupgradeneeded = () => request.result.createObjectStore("copies");
    request.onblocked = request.onerror = () => {
      blocked = true;
      reject(Error("The saved protocol copy is unavailable on this device."));
    };
    request.onsuccess = () => {
      const db = request.result;
      try {
        if (blocked) return;
        const transaction = db.transaction("copies", blob ? "readwrite" : "readonly");
        const store = transaction.objectStore("copies");
        const op = blob ? store.put(blob, STORAGE_KEY) : store.get(STORAGE_KEY);
        transaction.oncomplete = () => resolve(op.result);
        transaction.onabort = () => reject(transaction.error);
      } catch (error) {
        reject(error);
      } finally {
        db.close();
      }
    };
  });
}
// A preflight for native menu links. Full validation is performed on open.
export async function hasStoredProtocolPDF() {
  try {
    return (await deviceCopy())?.size === FILE_SIZE;
  } catch {
    return false;
  }
}

async function verify(blob, onProgress, signal) {
  if (blob.size !== FILE_SIZE || typeof blob.slice !== "function")
    throw Error("Choose the original 702-page March 2026 PDF used by the game.");
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) throw Error("Open the game over HTTPS to verify this edition.");
  const parts = new Uint8Array(Math.ceil(FILE_SIZE / CHUNK) * 32);
  for (let offset = 0; offset < FILE_SIZE; offset += CHUNK) {
    check(signal);
    const data = await blob.slice(offset, offset + CHUNK).arrayBuffer();
    const digest = await subtle.digest("SHA-256", data);
    check(signal);
    parts.set(new Uint8Array(digest), (offset / CHUNK) * 32);
    onProgress?.(Math.round((100 * Math.min(offset + CHUNK, FILE_SIZE)) / FILE_SIZE));
  }
  const result = new Uint8Array(await subtle.digest("SHA-256", parts));
  check(signal);
  if (Array.from(result, (n) => n.toString(16).padStart(2, "0")).join("") !== CHUNK_DIGEST)
    throw Error("This copy does not match the game's March 2026 edition.");
}

let loading;
async function reader() {
  if (globalThis.streetPDF?.boundedRanges) return globalThis.streetPDF;
  if (!loading)
    loading = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      const unavailable = () => {
        script.remove();
        reject(Error("The game's PDF reader is unavailable. Reconnect and try again."));
      };
      script.src = READER;
      script.onload = () =>
        globalThis.streetPDF?.boundedRanges ? resolve(globalThis.streetPDF) : unavailable();
      script.onerror = unavailable;
      document.head.append(script);
    }).finally(() => {
      loading = null;
    });
  return loading;
}

async function openRanges(blob, signal) {
  const api = await reader();
  check(signal);
  const range = new api.PDFDataRangeTransport(blob.size, null);
  let closed = false,
    task,
    failure;
  range.abort = () => {
    closed = true;
  };
  const cancel = () => {
    closed = true;
    task?.destroy().catch(() => {});
  };
  range.requestDataRange = async (start, end) => {
    try {
      const data = await blob.slice(start, end).arrayBuffer();
      if (data.byteLength !== end - start) throw Error("An original PDF page could not be read.");
      if (!closed) range.onDataRange(start, new Uint8Array(data));
    } catch (error) {
      failure = error;
      cancel();
    }
  };
  task = api.getDocument({
    range,
    rangeChunkSize: 65536,
    disableStream: true,
    disableAutoFetch: true,
    isEvalSupported: false,
    enableXfa: false,
    useSystemFonts: true,
  });
  signal?.addEventListener("abort", cancel, { once: true });
  try {
    const pdf = await task.promise;
    check(signal);
    if (pdf.numPages !== PAGE_COUNT) throw Error("Unexpected protocol page count.");
    return pdf;
  } catch (error) {
    if (!closed) await task.destroy().catch(() => {});
    check(signal);
    throw failure || error;
  } finally {
    signal?.removeEventListener("abort", cancel);
  }
}

// Accept only the game's own open original (blob:) or a host-configured path
// on this website. A blob is read locally, never forwarded to a server.
async function websiteCopy(url, signal) {
  const path = new URL(url, location.origin);
  if (
    path.origin !== location.origin ||
    path.username ||
    path.password ||
    (path.protocol !== location.protocol && path.protocol !== "blob:")
  )
    throw Error("The protocol source must be on the game website.");
  const response = await fetch(path, { signal, mode: "same-origin", redirect: "error" });
  if (!response.ok) throw Error("The website copy is unavailable. Choose your original PDF.");
  const length = Number(response.headers.get("Content-Length"));
  if (length && !response.headers.get("Content-Encoding") && length !== FILE_SIZE) {
    await response.body?.cancel();
    throw Error("The website copy is not the game's March 2026 edition.");
  }
  return response.blob();
}

export async function openProtocolPDF({ file, save = false, url, signal, onProgress } = {}) {
  check(signal);
  let blob = file,
    source = "file";
  if (!blob) {
    source = "device";
    try {
      blob = await deviceCopy();
    } catch {
      /* A file can still be opened without storage. */
    }
    check(signal);
    if (!blob && !url) return null;
  }
  if (blob) {
    try {
      await verify(blob, onProgress, signal);
    } catch (error) {
      check(signal);
      if (source !== "device" || !url) throw error;
      blob = null; // Keep the device copy untouched on a failed verification.
    }
  }
  if (!blob) {
    source = new URL(url, location.origin).protocol === "blob:" ? "file" : "website";
    blob = await websiteCopy(url, signal);
    await verify(blob, onProgress, signal);
  }
  check(signal);
  const original = blob.slice(0, FILE_SIZE, "application/pdf");
  const pdf = await openRanges(original, signal);
  let saved = source === "device",
    saveFailed = false,
    closing;
  const close = () => (closing ??= pdf.destroy());
  if (save && !saved && !signal?.aborted) {
    try {
      await deviceCopy(original);
      saved = true;
    } catch {
      saveFailed = true;
    }
  }
  if (signal?.aborted) {
    await close().catch(() => {});
    check(signal);
  }
  return { pdf, source, saved, saveFailed, close };
}

const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const zoomValue = (n) => clamp(Number.isFinite(n) ? n : 1, 0.5, 4);
const warning = (page) =>
  page === 639 ? " · Index and page heading differ" : page === 670 ? " · Route fields differ" : "";

// The host supplies a height-constrained scroll container. Placeholders have
// an estimated letter ratio until PDF.js reports each page's actual viewport.
// Only a small visible window owns canvases, with one active render at a time.
export function mountProtocolPages(container, pdf, { pages, startPage, onPage, onError, zoom = 1 } = {}) {
  const doc = container.ownerDocument,
    win = doc.defaultView;
  const all = pages?.length
    ? Array.from(new Set(pages))
    : Array.from({ length: pdf.numPages }, (_, i) => i + 1);
  if (!all.length || all.some((n) => !Number.isInteger(n) || n < 1 || n > pdf.numPages))
    throw RangeError("The requested protocol page is outside this document.");
  const stack = doc.createElement("div");
  stack.className = "protocol-pages";
  stack.style.cssText = "display:block;box-sizing:border-box;margin:0 auto;overflow-anchor:none;flex:none";
  const previous = [
    container.style.overflow,
    container.style.overflowAnchor,
    container.style.overscrollBehavior,
  ];
  Object.assign(container.style, {
    overflow: "auto",
    overflowAnchor: "none",
    overscrollBehavior: "contain",
  });
  const tiles = all.map((page, index) => {
    const row = doc.createElement("div"),
      paper = doc.createElement("div"),
      caption = doc.createElement("div");
    row.className = "protocol-tile";
    row.dataset.page = String(page);
    row.style.cssText = "display:block;position:relative;padding:0 0 10px;margin:0";
    caption.className = "protocol-tile-number";
    caption.textContent = "Page " + page + warning(page);
    caption.style.cssText = "padding:4px 0;font:600 13px/1.4 system-ui,sans-serif;overflow-wrap:anywhere";
    paper.className = "protocol-paper";
    paper.style.cssText =
      "position:relative;display:block;width:100%;aspect-ratio:8.5/11;background:#fff;overflow:hidden";
    paper.setAttribute("aria-busy", "true");
    row.append(caption, paper);
    stack.append(row);
    return { row, paper, page, index };
  });
  container.replaceChildren(stack);
  let destroyed = false,
    raf = 0,
    current = -1,
    pending = Math.max(0, all.indexOf(startPage));
  let width = 0,
    scale = 0,
    active = null,
    wanted = [],
    generation = 0;
  const resident = new Map(),
    failed = new Set();
  const small = (win.navigator.deviceMemory || 4) <= 4;
  const slots = small ? 6 : 8;
  const pixelLimit = small ? 1400000 : 2300000;
  zoom = zoomValue(zoom);
  function schedule() {
    if (!destroyed && !raf) raf = win.requestAnimationFrame(update);
  }
  function release(canvas) {
    if (!canvas) return;
    canvas.remove();
    canvas.width = canvas.height = 0;
  }
  function forget(tile) {
    release(resident.get(tile));
    resident.delete(tile);
    tile.paper.setAttribute("aria-busy", "true");
  }
  function origin() {
    return container.getBoundingClientRect().top + container.clientTop;
  }
  function locate(y) {
    let low = 0,
      high = tiles.length - 1;
    while (low < high) {
      const mid = (low + high) >> 1;
      if (tiles[mid].row.getBoundingClientRect().bottom <= y) low = mid + 1;
      else high = mid;
    }
    return low;
  }
  function anchor() {
    const y = origin(),
      row = tiles[locate(y)].row;
    const bounds = row.getBoundingClientRect();
    const fraction = (y - bounds.top) / Math.max(1, bounds.height);
    return () => {
      const now = row.getBoundingClientRect();
      container.scrollTop += now.top - y + now.height * fraction;
    };
  }
  function valid(job) {
    return !destroyed && job.generation === generation && wanted.includes(job.tile);
  }
  async function paint(tile) {
    const job = (active = { tile, generation });
    let page, canvas;
    try {
      page = await pdf.getPage(tile.page);
      if (!valid(job)) return;
      const unit = page.getViewport({ scale: 1 });
      if (!(unit.width > 0 && unit.height > 0)) throw Error("Invalid PDF page dimensions.");
      if (!tile.measured) {
        const restore = anchor();
        tile.paper.style.aspectRatio = unit.width + "/" + unit.height;
        tile.measured = true;
        restore();
      }
      const factor = Math.min(
        (width * scale) / unit.width,
        Math.sqrt(pixelLimit / (unit.width * unit.height)),
        3072 / unit.width,
        3072 / unit.height,
      );
      const viewport = page.getViewport({ scale: factor });
      canvas = doc.createElement("canvas");
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      canvas.style.cssText = "display:block;position:absolute;inset:0;width:100%;height:100%";
      canvas.setAttribute("role", "img");
      canvas.setAttribute("aria-label", "Original guideline page " + tile.page);
      const context = canvas.getContext("2d", { alpha: false });
      if (!context) throw Error("This device could not render the page.");
      job.task = page.render({ canvasContext: context, viewport });
      await job.task.promise;
      if (!valid(job)) return;
      tile.paper.replaceChildren(canvas);
      tile.paper.setAttribute("aria-busy", "false");
      resident.set(tile, canvas);
      canvas = null;
    } catch (error) {
      if (valid(job) && error?.name !== "RenderingCancelledException") {
        failed.add(tile);
        const retry = doc.createElement("button");
        retry.type = "button";
        retry.textContent = "Retry page " + tile.page;
        retry.onclick = () => {
          failed.delete(tile);
          retry.remove();
          tile.paper.setAttribute("aria-busy", "true");
          schedule();
        };
        tile.paper.replaceChildren(retry);
        tile.paper.setAttribute("aria-busy", "false");
        onError?.(error, tile.page);
      }
    } finally {
      release(canvas);
      page?.cleanup();
      active = null;
      schedule();
    }
  }
  function update() {
    raf = 0;
    if (destroyed || !container.clientWidth || !container.clientHeight) return;
    const nextWidth = Math.max(1, Math.round(Math.min(container.clientWidth, 1160) * zoom));
    const nextScale = clamp(win.devicePixelRatio || 1, 1, 2);
    if (nextWidth !== width || nextScale !== scale) {
      const restore = width && pending < 0 ? anchor() : null;
      width = nextWidth;
      scale = nextScale;
      generation++;
      stack.style.width = width + "px";
      for (const tile of resident.keys()) forget(tile);
      restore?.();
    }
    const y = origin(),
      height = container.clientHeight;
    if (pending >= 0) {
      container.scrollTop += tiles[pending].row.getBoundingClientRect().top - y;
      pending = -1;
    }
    const first = locate(y + 1),
      last = locate(y + height - 1);
    const atEnd = container.scrollTop > 0 && container.scrollTop + height >= container.scrollHeight - 2;
    const index = atEnd ? last : locate(y + Math.min(0.24 * height, 120));
    wanted = tiles
      .slice(Math.max(0, first - 1), Math.min(last + 2, tiles.length))
      .sort((a, b) => Math.abs(a.index - index) - Math.abs(b.index - index))
      .slice(0, slots);
    for (const tile of resident.keys()) if (!wanted.includes(tile)) forget(tile);
    if (active && !valid(active)) active.task?.cancel();
    if (index !== current) {
      current = index;
      onPage?.(all[index], index, all.length);
    }
    if (!active && !destroyed) {
      const next = wanted.find((tile) => !resident.has(tile) && !failed.has(tile));
      if (next) void paint(next);
    }
  }
  const observer = win.ResizeObserver ? new win.ResizeObserver(schedule) : null;
  observer?.observe(container);
  win.addEventListener("resize", schedule);
  container.addEventListener("scroll", schedule, { passive: true });
  schedule();
  return {
    goTo(page) {
      const index = all.indexOf(page);
      if (index < 0 || destroyed) return false;
      pending = index;
      schedule();
      return true;
    },
    setZoom(value) {
      zoom = zoomValue(value);
      schedule();
      return zoom;
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      if (raf) win.cancelAnimationFrame(raf);
      observer?.disconnect();
      container.removeEventListener("scroll", schedule);
      win.removeEventListener("resize", schedule);
      active?.task?.cancel();
      for (const tile of resident.keys()) forget(tile);
      stack.remove();
      [container.style.overflow, container.style.overflowAnchor, container.style.overscrollBehavior] =
        previous;
    },
  };
}
