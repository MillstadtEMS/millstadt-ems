// Only the menu is mounted on game startup. The lab is loaded on request.
const lab = new URL("./index.html", import.meta.url);
const id = "d39-missions-launch";

export function connectMissionLab(doc) {
  const view = doc.defaultView;
  const sheet = doc.getElementById("sheet");
  if (!view || !sheet || doc.getElementById(id)) return;
  // The authenticated flight viewer creates this container for its Play frame.
  // The fragment only selects a UI. No session or player data crosses over.
  const testing = Boolean(view.frameElement?.closest("#dev-stage"));
  const url = lab.href + (testing ? "#test" : "");
  let finish;

  function openLab(event) {
    event.preventDefault();
    event.stopPropagation();
    if (finish) return;
    const origin = event.currentTarget;
    const dialog = doc.createElement("dialog");
    if (typeof dialog.showModal !== "function") {
      view.open(url, "_blank", "noopener,noreferrer");
      return;
    }
    dialog.id = "d39-missions-player";
    dialog.setAttribute("aria-label", "District 39 mission lab");
    dialog.style.cssText =
      "position:fixed;inset:0;margin:0;border:0;padding:0;width:100%;height:100%;max-width:none;max-height:none;display:flex;flex-direction:column;overflow:hidden;background:#0b1c2c;color:white";
    const close = doc.createElement("button");
    close.type = "button";
    close.textContent = "← Back to game";
    close.style.cssText =
      "display:block;position:static;flex:none;width:100%;min-height:44px;height:auto;padding:8px max(14px,var(--ss-safe-left,0px));padding-top:calc(8px + var(--ss-safe-top,0px));font:700 15px system-ui;text-align:left;background:#132e42;color:#94ead8;cursor:pointer;border:none;border-bottom:1px solid #365265;border-radius:0";
    const frame = doc.createElement("iframe");
    frame.title = testing ? "District 39 mission lab bug test" : "District 39 mission lab";
    frame.referrerPolicy = "no-referrer";
    frame.style.cssText = "display:block;flex:1;width:100%;min-height:0;border:0";
    frame.src = url;

    function receive(message) {
      if (message.origin === lab.origin && message.source === frame.contentWindow &&
          message.data?.type === "district39-missions-exit") finish?.();
    }
    finish = () => {
      view.removeEventListener("message", receive);
      if (dialog.open) dialog.close();
      dialog.remove();
      finish = undefined;
      if (origin.isConnected) origin.focus({ preventScroll: true });
    };
    close.onclick = () => finish?.();
    dialog.oncancel = (e) => { e.preventDefault(); finish?.(); };
    for (const type of ["click", "keydown", "keyup", "pointerdown", "pointerup"]) {
      dialog.addEventListener(type, (e) => e.stopPropagation());
    }
    dialog.append(close, frame);
    doc.body.append(dialog);
    view.addEventListener("message", receive);
    dialog.showModal();
    close.focus({ preventScroll: true });
  }

  function refresh() {
    if (sheet.querySelector("#" + id)) return;
    const practice = sheet.querySelector('[data-rescue="practice-room"]');
    const dispatch = sheet.querySelector('[data-rescue="random"]');
    const anchor = practice || dispatch || sheet.querySelector('[data-action="calls"]');
    if (!anchor) return;
    const launch = doc.createElement("button");
    launch.id = id;
    launch.type = "button";
    launch.className = practice ? "quick-call" : dispatch ? "accept-call" : "shift-run";
    launch.setAttribute("aria-haspopup", "dialog");
    launch.textContent = testing ? "Mission lab · Bug test" : "Mission lab · 150 EMS calls";
    launch.addEventListener("click", openLab);
    anchor.after(launch);
  }

  const observer = new view.MutationObserver(refresh);
  observer.observe(sheet, { childList: true, subtree: true });
  refresh();
  view.addEventListener("pagehide", (event) => {
    if (event.persisted) return;
    observer.disconnect();
    sheet.querySelector("#" + id)?.remove();
    finish?.();
  });
}
