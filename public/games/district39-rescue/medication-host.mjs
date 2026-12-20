import { attachMedicationBridge } from "./medication-bridge.mjs";
import { medicationForButton } from "./medication-catalog.mjs";

export function openMedication(doc, options = {}) {
  const { onExit, page, id, volumeMl, dose, unit } = options;
  const view = doc.defaultView;
  if (!view || doc.querySelector("#d39-med-player")) return;
  const dialog = doc.createElement("dialog"),
    frame = doc.createElement("iframe");
  dialog.id = "d39-med-player";
  dialog.setAttribute("aria-label", "Medication movie");
  dialog.style.cssText =
    "position:fixed;inset:0;display:flex;margin:0;border:0;padding:0;width:100%;max-width:none;height:100%;max-height:none;background:#0b1a29;color:white";
  frame.style.cssText = "border:0;width:100%;height:100%;display:block;flex:1";
  frame.title = "District 39 medication movie";
  // Keep simulated dose choices out of URLs, history and server logs.
  frame.src = globalThis.STREET_SHIFT_LOCAL_ACTIVITIES ? "./medication-movies.html" : "/games/district39-rescue/medications.html?embedded=1";
  let closed = false;
  function finish() {
    if (closed) return;
    closed = true;
    view.removeEventListener("message", receive);
    view.removeEventListener("pagehide", finish);
    if (dialog.open) dialog.close();
    dialog.remove();
    onExit?.();
  }
  function receive(event) {
    if (event.source !== frame.contentWindow || event.origin !== view.location.origin) return;
    if (event.data?.type === "district39-medication-exit") finish();
    if (event.data?.type === "district39-medication-ready") {
      frame.contentWindow.postMessage(
        {
          type: "district39-medication-play",
          options: { id, page, volumeMl, dose, unit, auto: options.source === "native-drill" },
        },
        view.location.origin,
      );
    }
  }
  view.addEventListener("message", receive);
  view.addEventListener("pagehide", finish, { once: true });
  dialog.addEventListener("cancel", (e) => {
    e.preventDefault();
    finish();
  });
  // Movie controls must never become drive, dispatch or camera input.
  // The embedded document also has its own Exit message handler.
  function isolate(event) {
    event.stopPropagation();
    if (event.type === "keydown" && event.key === "Escape") {
      event.preventDefault();
      finish();
    }
  }
  dialog.addEventListener("keydown", isolate, true);
  dialog.addEventListener("keyup", isolate, true);
  dialog.append(frame);
  doc.body.append(dialog);
  dialog.showModal();
  frame.focus();
  return finish;
}

export function connectMedications(doc) {
  let stop = null;
  const select = () => {
    const button = doc.querySelector('#sheet .crew-console button[data-drill="give"]:enabled');
    if (!button || button.closest("[hidden],[inert]")) return;
    const med = medicationForButton(button);
    if (
      !med ||
      !["IV", "IM", "IV / IO", "IN", "nebulized"].includes(med.route) ||
      doc.getElementById("d39-volume")
    )
      return;
    const label = doc.createElement("label"),
      amount = doc.createElement("input");
    label.textContent = "Movie volume · mL";
    label.style.cssText =
      "display:flex;gap:8px;align-items:center;flex-wrap:wrap;font:600 14px system-ui;padding:6px;color:white;background:#102a40;border-radius:8px;grid-column:1/-1";
    amount.id = "d39-volume";
    amount.type = "text";
    amount.inputMode = "decimal";
    amount.maxLength = 9;
    amount.autocomplete = "off";
    amount.placeholder = "Optional";
    amount.style.cssText =
      "font:16px system-ui;min-width:60px;width:100px;height:40px;padding:6px;border:1px solid #8aa6bb;border-radius:6px;background:#071727;color:white";
    amount.dataset.medicine = med.id;
    amount.addEventListener("input", () => {
      const v = amount.value.trim().replace(",", ".");
      const valid = /^(?:\d{1,4}(?:\.\d{1,4})?|\.\d{1,4})$/.test(v) && Number(v) > 0;
      amount.setCustomValidity(!v || valid ? "" : "Use a positive mL amount.");
      amount.style.borderColor = amount.validity.valid ? "#8aa6bb" : "#ff9372";
    });
    label.append(amount);
    button.before(label);
  };
  const sheet = doc.getElementById("sheet");
  const observer = new MutationObserver(select);
  if (sheet)
    observer.observe(sheet, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["disabled"],
    });
  select();
  const detach = attachMedicationBridge(doc, (record) => {
    stop = openMedication(doc, record);
  });
  return () => {
    observer.disconnect();
    detach();
    stop?.();
    doc.getElementById("d39-volume")?.parentElement?.remove();
  };
}
