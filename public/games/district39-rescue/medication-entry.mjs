import { startMedication } from "./medication-player.mjs";
import { FORMULARY, MEDICATIONS } from "./medication-catalog.mjs";
const root = document.querySelector("#meds"),
  params = new URLSearchParams(location.search);
let dispose;
function onExit() {
  if (window.parent === window) location.replace("/games/emergency-response-39#rescue-shift");
  else window.parent.postMessage({ type: "district39-medication-exit" }, location.origin);
}
function start(o) {
  const page = FORMULARY.find((m) => m.page === Number(o.page))?.page;
  const id = MEDICATIONS.find((m) => m.id === o.id)?.id;
  const number = (n) => (Number.isFinite(n) && n > 0 ? n : undefined);
  const unit = typeof o.unit === "string" && /^[a-zA-Zµμ/]{1,12}$/.test(o.unit) ? o.unit : undefined;
  dispose = startMedication(root, {
    page,
    id,
    volumeMl: number(o.volumeMl),
    dose: number(o.dose),
    unit,
    onExit,
    onFinished: o.auto && id ? onExit : undefined,
  });
}
if ((globalThis.STREET_SHIFT_LOCAL_ACTIVITIES || params.has("embedded")) && window.parent !== window) {
  const receive = (e) => {
    if (
      e.source !== parent ||
      e.origin !== location.origin ||
      e.data?.type !== "district39-medication-play"
    )
      return;
    window.removeEventListener("message", receive);
    start(e.data.options || {});
  };
  window.addEventListener("message", receive);
  parent.postMessage({ type: "district39-medication-ready" }, location.origin);
} else start({ page: params.get("page"), id: params.get("id") });
window.addEventListener("pagehide", () => dispose?.(), { once: true });
