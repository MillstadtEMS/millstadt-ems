import { PROTOCOLS } from "./protocol-index.mjs";

// The phone uses 1-based PDF page numbers for the index, call recommendations,
// bookmarks and section links. Match by page, never by a displayed title.
const entries = new Map();
for (const entry of PROTOCOLS) {
  for (const page of entry.pages) entries.set(page, entry);
}

const libraryId = "d39-protocol-library";
const articleButtons = [
  'button[data-phone="page"][data-page]',
  'button[data-phone="topic"][data-page]',
  'button[data-phone="part"][data-page]',
].join(",");

function blobSource(phone) {
  const source = phone.querySelector("a.ph-source[href]:not([hidden])");
  if (!source) return null;
  try {
    const url = new URL(source.href);
    if (url.protocol !== "blob:" || url.origin !== phone.ownerDocument.location.origin) return null;
    url.hash = "";
    return url.href;
  } catch {
    return null;
  }
}

// onOpen must return true synchronously to handle the choice. Any other
// return value leaves the game's click intact. A reader can also dismiss
// itself and call openNative() to return to the game's original PDF picker.
export function attachProtocolBridge(doc, onOpen) {
  const view = doc.defaultView;
  if (!view || !doc.body) return () => {};
  let phone,
    libraryButton,
    sessionURL = null,
    bypass = null,
    disposed = false;
  const style = doc.createElement("style");
  style.textContent = `
    #ss-phone .ph-top:has(> #d39-protocol-library) {
      grid-template-columns: auto minmax(0,1fr) auto auto;
      column-gap: 3px;
    }
    #ss-phone .ph-top:has(> #d39-protocol-library) > b {
      text-align: center; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }
    #ss-phone .ph-top #d39-protocol-library { font-weight: 650; }
  `;
  doc.head.append(style);
  function remember() {
    if (!phone?.open) sessionURL = null;
    else if (phone.querySelector("a.ph-source")) sessionURL = blobSource(phone);
  }
  const sourceObserver = new view.MutationObserver(remember);
  function connect() {
    const current = doc.getElementById("ss-phone");
    if (phone === current && libraryButton?.isConnected) return;
    sourceObserver.disconnect();
    sessionURL = null;
    libraryButton?.remove();
    phone = current;
    const top = phone?.querySelector(".ph-top");
    if (!top) return;
    libraryButton = doc.createElement("button");
    libraryButton.type = "button";
    libraryButton.id = libraryId;
    libraryButton.textContent = "Library";
    libraryButton.title = "Browse full, scrolling protocols";
    top.insertBefore(libraryButton, top.querySelector('[data-phone="expand"]'));
    // The native PDF link disappears while browsing the index. Its checked
    // blob URL remains valid only for this open phone session.
    sourceObserver.observe(phone, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["open", "href", "hidden"],
    });
    remember();
  }
  const mount = new view.MutationObserver(connect);
  mount.observe(doc.body, { childList: true });
  connect();

  function click(event) {
    const button = event.target?.closest?.("button");
    if (
      !button ||
      button === bypass ||
      !phone?.open ||
      !phone.contains(button) ||
      event.defaultPrevented ||
      button.matches(":disabled") ||
      button.closest("[hidden], [inert]")
    )
      return;
    if (["close", "forget"].includes(button.dataset.phone)) sessionURL = null;
    const library = button === libraryButton;
    const page = Number(button.dataset.page);
    const entry = entries.get(page);
    const edition = phone.querySelector(".ph-agency small")?.textContent;
    const upperLimit = phone.querySelector("#ph-number")?.max;
    // Keep the medication shortcut, practice tracker, raw PDF and unrelated
    // navigation native. A missing page or a different edition falls through.
    if (
      !library &&
      (!entry ||
        !button.matches(articleButtons) ||
        (edition && !edition.includes("March 2026")) ||
        (upperLimit && upperLimit !== "702") ||
        phone.querySelector(".ph-meds, .ph-study") ||
        /medication/i.test(phone.getAttribute("aria-label") || ""))
    )
      return;
    const origin = phone;
    const openNative = () => {
      if (disposed || !origin.open || !origin.contains(button) || library) return;
      bypass = button;
      try {
        button.click();
      } finally {
        bypass = null;
      }
    };
    const sourceUrl = blobSource(phone) || sessionURL;
    const request = library
      ? { library: true, title: "Protocol library", pages: [], startPage: 1, sourceUrl }
      : {
          library: false,
          id: entry.id,
          title: entry.title,
          collection: entry.doc,
          group: entry.group,
          sections: entry.sections,
          pages: entry.pages.slice(),
          startPage: page,
          sourceUrl,
          openNative,
        };
    if (onOpen(request) === true) {
      event.preventDefault();
      event.stopPropagation();
    }
  }
  doc.addEventListener("click", click, true);
  return () => {
    disposed = true;
    mount.disconnect();
    sourceObserver.disconnect();
    doc.removeEventListener("click", click, true);
    libraryButton?.remove();
    style.remove();
    sessionURL = phone = null;
  };
}
