// Read the original March 2026 guideline PDF in an isolated modal with a
// continuous swipe/scroll viewer and the verified title/page index. No
// generated recommendations, invented document text, or external URLs.
import { PROTOCOLS } from "./protocol-index.mjs";
import { openProtocolPDF, mountProtocolPages } from "./protocol-pages.mjs";

const TOTAL = 702;
const clean = (x, max = 300) => (typeof x === "string" ? x.trim().slice(0, max) : "");
const validPage = (n) => Number.isInteger(n) && n >= 1 && n <= TOTAL;
const pagesOf = (x) => (Array.isArray(x) ? [...new Set(x.filter(validPage))] : []);
const normalize = (s) =>
  String(s ?? "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
function ranges(pages) {
  if (!pages.length) return "No indexed pages";
  const runs = [];
  for (const page of pages) {
    const previous = runs.at(-1);
    if (previous && page === previous[1] + 1) previous[1] = page;
    else runs.push([page, page]);
  }
  return (
    (pages.length === 1 ? "Page " : "Pages ") + runs.map(([a, b]) => (a === b ? a : a + "–" + b)).join(", ")
  );
}
const catalog = PROTOCOLS.filter((x) => clean(x?.id) && clean(x.title) && pagesOf(x.pages).length).map(
  (x) => ({
    id: clean(x.id),
    title: clean(x.title),
    doc: clean(x.doc),
    group: clean(x.group),
    pages: pagesOf(x.pages),
    sections: Array.isArray(x.sections)
      ? x.sections
          .filter((s) => Array.isArray(s) && clean(s[0]) && validPage(s[1]))
          .map((s) => [clean(s[0]), s[1]])
      : [],
    search: normalize(
      [
        x.title,
        x.doc,
        x.group,
        x.search,
        ...(Array.isArray(x.sections) ? x.sections.map((s) => s[0]) : []),
      ].join(" "),
    ),
  }),
);
const collectionNames = [...new Set(catalog.map((x) => x.doc).filter(Boolean))];
const zoomOptions = [
  ["Fit width", 1],
  ["125%", 1.25],
  ["150%", 1.5],
  ["200%", 2],
  ["300%", 3],
];
function sourceURL(value, doc) {
  if (typeof value !== "string" || !value || value.length > 4096) return undefined;
  try {
    const u = new URL(value, doc.baseURI),
      here = doc.defaultView.location;
    return u.origin === here.origin &&
      !u.username &&
      !u.password &&
      (u.protocol === here.protocol || u.protocol === "blob:")
      ? u.href
      : undefined;
  } catch {
    return undefined;
  }
}
function chosen(selection) {
  if (selection?.library) return null;
  const req = pagesOf(selection?.pages),
    start = validPage(selection?.startPage) ? selection.startPage : req[0];
  if (!req.length && !start) return null;
  const entry = catalog.find((x) => x.id === selection.id) || catalog.find((x) => x.pages.includes(start));
  if (entry) return { ...entry, start: entry.pages.includes(start) ? start : entry.pages[0] };
  const pages = req.length ? req : [start];
  return {
    id: "",
    title: clean(selection.title) || "Original guideline pages",
    doc: clean(selection.collection),
    group: clean(selection.group),
    pages,
    sections: [],
    start: pages.includes(start) ? start : pages[0],
  };
}

const CSS = `
:host{color:#eef5fa;font:500 15px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif;width:100%;height:100%;display:block;color-scheme:dark}
*{box-sizing:border-box}
[hidden]{display:none!important}
.app{height:100%;width:100%;min-height:0;display:flex;flex-direction:column;overflow:hidden;background:#102438}
header{flex-shrink:0;display:flex;align-items:center;justify-content:space-between;gap:14px;background:#142f47;padding:12px 18px;border-bottom:1px solid #45617a}
.brand{min-width:0;flex:1}
.brand small{display:block;color:#94b6c8;font-size:11px;letter-spacing:.09em;text-transform:uppercase;font-weight:800;margin-bottom:3px}
h1,h2,h3,p{margin:0}
h1{font-size:clamp(19px,2.4vw,27px);line-height:1.15;letter-spacing:-.02em;overflow-wrap:anywhere}
h2{font-size:clamp(18px,2vw,25px);line-height:1.2}
h3{font-size:15px;font-weight:800}
button,select,input{font:inherit}
button,select{border:1px solid #53758c;border-radius:8px;color:#eff7fc;background:#233e57;min-height:42px;font-weight:720;padding:8px 12px;cursor:pointer;touch-action:manipulation}
button:hover{background:#325575}
button.primary{background:#70e1d2;color:#092737;border-color:#70e1d2}
button.primary:hover{background:#a1ede3}
button:disabled{opacity:.55;cursor:not-allowed}
:is(button,select,input):focus-visible{outline:3px solid #f4c55f;outline-offset:2px}
.btnrow{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.close{flex:0 0 auto}
.statusbar{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 18px;border-bottom:1px solid #3b5369;background:#182e42;flex-shrink:0}
.status{font-size:13px;color:#c8d9e4;overflow-wrap:anywhere;min-width:0}
.status.warn{color:#ffd59b}
progress{width:105px;height:7px;accent-color:#70e1d2}
.remember{display:flex;align-items:center;gap:7px;font-size:12px;color:#c9d9e2;white-space:nowrap}
.remember input{width:18px;height:18px;accent-color:#70e1d2;margin:0}
.controls{display:flex;gap:9px;align-items:end;padding:14px 18px 10px;flex-shrink:0}
label.field{display:grid;gap:5px;min-width:0}
label.field>span{font-size:12px;font-weight:740;color:#bfd2e0}
.search{flex:1}
.search input{width:100%;min-height:42px;border-radius:8px;border:1px solid #577b90;background:#091b2d;color:#eaf7ff;padding:9px 12px}
.search input::placeholder{color:#8da8bb}
.collection{max-width:43%}
select{max-width:100%}
.library,.article{display:flex;flex-direction:column;flex:1;min-height:0}
.summary{padding:2px 18px 10px;font-size:13px;color:#a9bdca;flex-shrink:0}
.list{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:0 18px 20px;touch-action:pan-y;scrollbar-color:#54738b #102438}
.group-title{margin:14px 0 5px;padding:6px 0;color:#a5c6d7;font-size:12px;text-transform:uppercase;font-weight:850;letter-spacing:.04em;border-bottom:1px solid #36526b}
.entry{display:flex;width:100%;align-items:center;justify-content:space-between;gap:10px;text-align:left;background:#192f45;border:1px solid #34546a;border-radius:8px;margin:6px 0;padding:10px 13px;min-height:54px;overflow-wrap:anywhere}
.entry .detail{min-width:0;flex:1}
.entry strong{font-size:15px;line-height:1.3;display:block;color:#f1f7fb}
.entry small{font-size:12px;color:#a9c2d1;display:block;margin-top:3px}
.entry .arrow{color:#74e0d2;font-weight:850;font-size:19px}
.empty{color:#cbdde9;padding:22px 0}
.articlehead{flex-shrink:0;padding:10px 18px;background:#162d42;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:9px;border-bottom:1px solid #3a5368}
.arttitle{flex:1;min-width:min(260px,100%);overflow-wrap:anywhere}
.artsub{font-size:12px;color:#abc5d3;margin-top:4px;overflow-wrap:anywhere}
.arttools{display:flex;align-items:center;flex-wrap:wrap;gap:8px;flex-shrink:0}
.pageno{font-size:13px;font-weight:750;color:#c2dbdf;white-space:nowrap;font-variant-numeric:tabular-nums}
.sectionchooser{min-width:120px;max-width:min(44vw,300px)}
.viewer{width:100%;flex:1;min-height:0;background:#0c1d2b;scrollbar-color:#5e7e96 #0c1d2b;overflow:auto;overscroll-behavior:contain;touch-action:pan-x pan-y;position:relative}
.viewer .protocol-pages{padding:0 8px}
.viewer .protocol-tile{color:#bed2de}
.viewer .protocol-paper{box-shadow:0 3px 11px #07101888;border-radius:2px}
.viewer .protocol-paper button{position:absolute;top:20px;left:20px;background:#294963;color:#fff}
.viewer .protocol-tile-number{color:#bacfdc}
.no-pdf{display:grid;gap:15px;padding:clamp(15px,3vw,26px);max-width:730px;margin:0 auto;color:#d9e6ed}
.no-pdf p{color:#b5cbd8}
.sectionmeta{display:grid;gap:8px}
.sectionmeta li{line-height:1.45;color:#d9e8ef}
.sectionmeta ul{margin:0;padding:0 0 0 20px}
.footer{font-size:11px;color:#a9becb;text-align:left;padding:6px 18px max(6px,env(safe-area-inset-bottom));flex-shrink:0;border-top:1px solid #314b61;background:#142b40}
@media(max-width:680px){
 header{padding:10px 12px;gap:9px}
 .statusbar{align-items:flex-start;flex-direction:column;gap:7px;padding:8px 12px}
 .statusbar .btnrow{width:100%;gap:8px}
 .controls{padding:10px 12px;gap:7px}
 .collection{max-width:44%}
 .summary{padding:0 12px 7px}
 .list{padding:0 12px 12px}
 .articlehead{padding:9px 12px;display:grid;gap:6px}
 .arttools{justify-content:flex-start;gap:7px}
 .arttools select{min-height:36px;padding:6px 8px;font-size:13px}
 .sectionchooser{max-width:45vw}
 .footer{padding:6px 12px}
 progress{width:70px}
}
@media(max-height:430px){
 header{padding:6px 12px}.brand small{margin:0;font-size:10px}
 .statusbar{padding:5px 12px;flex-direction:row;align-items:center}.statusbar .btnrow{width:auto}
 button,select{min-height:34px}.controls{padding:7px 12px}.summary{padding-bottom:3px}
 .articlehead{padding:5px 12px;display:flex;flex-wrap:nowrap}.artsub{margin-top:1px}.footer{display:none}
}
`;
let activeByDoc = new WeakMap();
export function showProtocols(doc, selection = { library: true }, onExit = () => {}) {
  if (!doc?.body || !doc.defaultView) throw Error("A protocol view document is required");
  // The native phone intercepts window keydown in capture phase while open.
  // In a same-origin wrapper, put our modal above the originating iframe so
  // search, scrolling and Escape are handled by the reader, not the phone.
  const originDoc = doc,
    originFocus = doc.activeElement;
  try {
    const parent = doc.defaultView.frameElement?.ownerDocument;
    if (
      doc.querySelector("#ss-phone[open]") &&
      parent?.body &&
      parent.defaultView.location.origin === doc.defaultView.location.origin
    )
      doc = parent;
  } catch {
    /* Cross-origin parents cannot be used. */
  }
  activeByDoc.get(doc)?.();
  const previousFocus = doc.activeElement;
  const el = (tag, content = "", cls = "") => {
    const n = doc.createElement(tag);
    if (content) n.textContent = content;
    if (cls) n.className = cls;
    return n;
  };
  const button = (text, action, fn, cls = "") => {
    const n = el("button", text, cls);
    n.type = "button";
    n.dataset.action = action;
    n.onclick = fn;
    return n;
  };
  const dialog = el("dialog");
  dialog.setAttribute("aria-label", "Clinical Guidelines protocol library");
  dialog.dataset.d39ProtocolModal = "";
  dialog.style.cssText =
    "all:initial;box-sizing:border-box;position:fixed;inset:0;margin:auto;width:min(1060px,calc(100vw - 20px));height:min(94vh,94dvh);max-height:100%;max-width:100%;padding:0;border:1px solid #7191a3;border-radius:12px;overflow:hidden;box-shadow:0 24px 88px #000b;background:#102438;color:#eef5fa;z-index:2147483647;";
  const outerStyle = el(
    "style",
    "dialog[data-d39-protocol-modal]::backdrop{background:#071421d9;}@media(max-width:680px){dialog[data-d39-protocol-modal]{width:100vw!important;height:100dvh!important;max-width:100vw!important;border:0!important;border-radius:0!important;}}",
  );
  doc.head.append(outerStyle);
  const host = el("div");
  host.style.cssText = "width:100%;height:100%;display:block";
  const root = host.attachShadow({ mode: "open" });
  dialog.append(host);
  const sheet = el("style", CSS),
    app = el("main", "", "app");
  root.append(sheet, app);
  let closed = false,
    pdfHandle = null,
    viewer = null,
    controller = null,
    loadId = 0,
    renderId = 0,
    loading = false,
    article = chosen(selection),
    zoom = 1,
    libraryScroll = 0;
  const originURL = sourceURL(selection.sourceUrl, doc);
  const header = el("header"),
    brand = el("div", "", "brand");
  brand.append(el("small", "Clinical Guidelines · March 2026"), el("h1", "Protocol library"));
  const back = button("‹ Library", "back", () => showLibrary());
  back.hidden = !article;
  const close = button("Close", "close", () => dispose(), "close");
  header.append(back, brand, close);
  app.append(header);
  const bar = el("div", "", "statusbar"),
    status = el("div", "Checking this device for the original PDF…", "status");
  status.setAttribute("role", "status");
  const imports = el("div", "", "btnrow"),
    remember = el("label", "", "remember"),
    rememberCheck = el("input");
  rememberCheck.type = "checkbox";
  rememberCheck.checked = true;
  remember.append(rememberCheck, el("span", "Remember on this device"));
  const file = el("input");
  file.type = "file";
  file.accept = "application/pdf,.pdf";
  file.hidden = true;
  const importButton = button("Import PDF", "import", () => file.click(), "primary");
  const nativeButton =
    typeof selection.openNative === "function"
      ? button("Original reader", "native", () => {
          const f = selection.openNative;
          dispose();
          f();
        })
      : null;
  if (nativeButton) nativeButton.hidden = true;
  const progress = el("progress");
  progress.max = 100;
  progress.value = 0;
  progress.hidden = true;
  imports.append(remember, importButton, progress, file);
  if (nativeButton) imports.append(nativeButton);
  bar.append(status, imports);
  app.append(bar);
  const library = el("section", "", "library"),
    controls = el("div", "", "controls");
  const searchLabel = el("label", "", "field search"),
    search = el("input");
  search.type = "search";
  search.placeholder = "Search topics, medications, procedures…";
  search.autocomplete = "off";
  searchLabel.append(el("span", "Search protocols"), search);
  const filterLabel = el("label", "", "field collection"),
    filter = el("select");
  const option = (label, value) => {
    const o = el("option", label);
    o.value = value;
    return o;
  };
  filter.append(option("All collections", ""));
  for (const name of collectionNames) filter.append(option(name, name));
  filterLabel.append(el("span", "Collection"), filter);
  controls.append(searchLabel, filterLabel);
  const summary = el("div", "", "summary");
  summary.setAttribute("aria-live", "polite");
  const list = el("div", "", "list");
  list.setAttribute("role", "list");
  library.append(controls, summary, list);
  app.append(library);
  const detail = el("section", "", "article"),
    articleHead = el("div", "", "articlehead"),
    articleText = el("div", "", "arttitle"),
    articleTitle = el("h2"),
    articleSub = el("p", "", "artsub"),
    articleTools = el("div", "", "arttools");
  articleText.append(articleTitle, articleSub);
  const pageNumber = el("span", "", "pageno");
  pageNumber.setAttribute("aria-live", "polite");
  const sections = el("select", "", "sectionchooser");
  sections.setAttribute("aria-label", "Jump to section");
  sections.hidden = true;
  const zoomSelect = el("select");
  zoomSelect.setAttribute("aria-label", "PDF zoom");
  for (const [label, value] of zoomOptions) zoomSelect.append(option(label, String(value)));
  articleTools.append(pageNumber, sections, zoomSelect);
  articleHead.append(articleText, articleTools);
  const scroll = el("div", "", "viewer");
  scroll.setAttribute("aria-label", "Continuous protocol pages");
  scroll.tabIndex = 0;
  detail.append(articleHead, scroll);
  app.append(detail);
  app.append(
    el(
      "footer",
      "Original document index and PDF pages · Verify agency guidance before patient care.",
      "footer",
    ),
  );
  doc.body.append(dialog);
  function statusText(message, warning = false) {
    status.textContent = message;
    status.classList.toggle("warn", warning);
  }
  function pdfStatus() {
    if (loading) return;
    progress.hidden = true;
    const has = !!pdfHandle;
    remember.hidden = has;
    importButton.hidden = has;
    importButton.disabled = false;
    if (nativeButton) nativeButton.hidden = has;
    if (!has)
      statusText("PDF unavailable · Import the original 702-page March 2026 PDF to read full text.", true);
    else {
      let source =
        pdfHandle.source === "device"
          ? "Verified PDF · Saved on this device"
          : pdfHandle.saved
            ? "Verified PDF · Saved on this device"
            : pdfHandle.source === "website"
              ? "Verified PDF · Website copy"
              : "Verified PDF · This session";
      if (pdfHandle.saveFailed) source += " · Device storage unavailable";
      statusText(source, !!pdfHandle.saveFailed);
    }
  }
  function renderIndex(keepScroll = false) {
    const top = keepScroll ? list.scrollTop : 0,
      tokens = normalize(search.value).split(" ").filter(Boolean);
    const entries = catalog.filter(
      (x) => (!filter.value || x.doc === filter.value) && tokens.every((t) => x.search.includes(t)),
    );
    summary.textContent = entries.length.toLocaleString() + " of " + catalog.length + " topics";
    const fragment = doc.createDocumentFragment();
    let group = "";
    for (const entry of entries) {
      const label = [entry.doc, entry.group].filter(Boolean).join(" / ");
      if (label !== group) {
        group = label;
        fragment.append(el("h3", label || "Protocols", "group-title"));
      }
      const row = el("div");
      row.setAttribute("role", "listitem");
      const b = button("", "topic", () => openArticle({ ...entry, start: entry.pages[0] }), "entry");
      b.dataset.topic = entry.id;
      const info = el("span", "", "detail");
      info.append(el("strong", entry.title), el("small", ranges(entry.pages)));
      b.append(info, el("span", "›", "arrow"));
      row.append(b);
      fragment.append(row);
    }
    if (!entries.length)
      fragment.append(
        el("p", "No matching title or topic. Try a shorter search or select another collection.", "empty"),
      );
    list.replaceChildren(fragment);
    list.scrollTop = top;
  }
  function stopViewer() {
    renderId++;
    if (viewer) {
      try {
        viewer.destroy();
      } catch {}
      viewer = null;
    }
  }
  function showLibrary() {
    stopViewer();
    article = null;
    detail.hidden = true;
    library.hidden = false;
    back.hidden = true;
    brand.querySelector("h1").textContent = "Protocol library";
    list.scrollTop = libraryScroll;
    search.focus({ preventScroll: true });
  }
  function noPdf() {
    scroll.replaceChildren();
    const box = el("div", "", "no-pdf");
    box.append(el("h3", article.title), el("p", ranges(article.pages)));
    if (article.sections.length) {
      const meta = el("div", "", "sectionmeta");
      meta.append(el("h3", "Indexed sections"));
      const ul = el("ul");
      for (const [title, page] of article.sections) ul.append(el("li", title + " · Page " + page));
      meta.append(ul);
      box.append(meta);
    }
    box.append(
      el(
        "p",
        loading
          ? "Checking for the original PDF. You can return to the library while it opens."
          : "The verified index is available. Import the original PDF to see the document itself and swipe continuously.",
      ),
    );
    if (!loading)
      box.append(button("Import original PDF", "article-import", () => file.click(), "primary"));
    scroll.append(box);
  }
  function renderArticle() {
    if (!article) return;
    stopViewer();
    articleTitle.textContent = article.title;
    articleSub.textContent = [article.doc, article.group, ranges(article.pages)]
      .filter(Boolean)
      .join(" · ");
    pageNumber.textContent = pdfHandle ? "Opening…" : ranges(article.pages);
    sections.replaceChildren(option("Jump to section", ""));
    for (const [title, n] of article.sections)
      if (article.pages.includes(n)) sections.append(option(title + " · p. " + n, String(n)));
    sections.hidden = !pdfHandle || sections.options.length < 2;
    zoomSelect.hidden = !pdfHandle;
    if (!pdfHandle) {
      noPdf();
      return;
    }
    const id = renderId;
    try {
      viewer = mountProtocolPages(scroll, pdfHandle.pdf, {
        pages: article.pages,
        startPage: article.start,
        zoom,
        onPage: (page, index, total) => {
          if (id !== renderId || closed) return;
          pageNumber.textContent = "p. " + page + " · " + (index + 1) + " of " + total;
          article.start = page;
        },
        onError: (error, page) => {
          if (id !== renderId || closed) return;
          statusText("Page " + page + " could not render. Retry that page in the viewer.", true);
        },
      });
    } catch {
      statusText(
        "The selected guideline pages could not open. Return to the library or try the original reader.",
        true,
      );
      scroll.replaceChildren(el("p", "The original PDF viewer could not open this topic.", "no-pdf"));
    }
  }
  function openArticle(entry) {
    if (!library.hidden) libraryScroll = list.scrollTop;
    article = entry;
    library.hidden = true;
    detail.hidden = false;
    back.hidden = false;
    brand.querySelector("h1").textContent = "Protocol reader";
    zoom = 1;
    zoomSelect.value = "1";
    renderArticle();
    scroll.focus({ preventScroll: true });
  }
  async function loadPDF(options = {}) {
    controller?.abort();
    const ctrl = new AbortController();
    controller = ctrl;
    const id = ++loadId;
    loading = true;
    importButton.disabled = true;
    progress.hidden = false;
    progress.value = 0;
    statusText(
      options.file ? "Verifying the selected original PDF…" : "Checking and verifying the device PDF…",
    );
    if (article && !pdfHandle) renderArticle();
    try {
      const next = await openProtocolPDF({
        ...options,
        signal: ctrl.signal,
        onProgress: (n) => {
          if (id !== loadId || closed) return;
          progress.value = Math.max(0, Math.min(100, Number(n) || 0));
          statusText("Verifying the original PDF · " + Math.round(progress.value) + "%");
        },
      });
      if (closed || id !== loadId || ctrl.signal.aborted) {
        if (next) await next.close().catch(() => {});
        return;
      }
      if (next) {
        stopViewer();
        const old = pdfHandle;
        pdfHandle = next;
        if (old) await old.close().catch(() => {});
      }
      loading = false;
      pdfStatus();
      if (article) renderArticle();
    } catch (error) {
      if (closed || id !== loadId || ctrl.signal.aborted) return;
      loading = false;
      pdfStatus();
      const message =
        clean(error?.message, 250) ||
        "The original PDF could not open. Import the matching March 2026 edition.";
      statusText(message, true);
      if (article && !pdfHandle) renderArticle();
    }
  }
  function dispose() {
    if (closed) return;
    closed = true;
    loadId++;
    controller?.abort();
    stopViewer();
    const old = pdfHandle;
    pdfHandle = null;
    if (old) void Promise.resolve(old.close()).catch(() => {});
    dialog.removeEventListener("close", closedDialog);
    dialog.removeEventListener("cancel", cancelDialog);
    if (dialog.open) dialog.close();
    dialog.remove();
    outerStyle.remove();
    if (activeByDoc.get(doc) === dispose) activeByDoc.delete(doc);
    try {
      if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
      if (originDoc !== doc && originFocus?.isConnected) originFocus.focus({ preventScroll: true });
    } catch {}
    onExit();
  }
  function closedDialog() {
    dispose();
  }
  function cancelDialog(e) {
    e.preventDefault();
    dispose();
  }
  dialog.addEventListener("close", closedDialog);
  dialog.addEventListener("cancel", cancelDialog);
  search.oninput = () => renderIndex();
  filter.onchange = () => renderIndex();
  sections.onchange = () => {
    const n = Number(sections.value);
    if (validPage(n)) viewer?.goTo(n);
    sections.value = "";
  };
  zoomSelect.onchange = () => {
    zoom = Number(zoomSelect.value) || 1;
    viewer?.setZoom(zoom);
  };
  file.onchange = () => {
    const selectedFile = file.files?.[0];
    file.value = "";
    if (selectedFile) void loadPDF({ file: selectedFile, save: rememberCheck.checked });
  };
  activeByDoc.set(doc, dispose);
  renderIndex();
  dialog.showModal();
  if (article) openArticle(article);
  else {
    detail.hidden = true;
    search.focus({ preventScroll: true });
  }
  // The verified device copy is preferred. A native bridge may supply a
  // same-origin live blob URL; the renderer verifies it to the very same edition.
  void loadPDF(originURL ? { url: originURL } : {});
  return dispose;
}
