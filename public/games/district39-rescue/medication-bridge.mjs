import { medicationForButton } from "./medication-catalog.mjs";

const consoleSelector = "#sheet .crew-console";
const giveSelector = consoleSelector + ' button[data-drill="give"]:enabled';

function quantity(value) {
  if (typeof value !== "string" || !/^(?:\d+\.?\d*|\.\d+)$/.test(value.trim())) return null;
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : null;
}

// The current signed drills omit numerical quantities. Only read an explicit
// choice on the confirmation button. Never parse a vitals value, protocol
// page, reference range, or a vial's inventory balance as a selected dose.
function selection(button, med) {
  const { dose, unit, volumeMl } = button.dataset;
  const field = button.previousElementSibling?.querySelector?.("#d39-volume");
  const movieMl =
    field?.dataset.medicine === med.id && field.validity.valid
      ? quantity(field.value.replace(",", "."))
      : null;
  const amount = quantity(dose);
  const units = unit?.trim();
  const hasDose = amount !== null && units && units.length <= 32;
  return {
    source: "native-drill",
    id: med.id,
    label: med.label,
    drug: med.name,
    route: med.route ?? null,
    dose: hasDose ? amount : null,
    unit: hasDose ? units : null,
    volumeMl: quantity(volumeMl) ?? movieMl,
  };
}

// Native code replaces the entire sheet as it processes Give now. Capture
// the old heading first, then look at the new chart on the same click's
// bubble phase. Checking, holding and recording a deviation are separate
// actions. A Give rejected by the game never gets the recorded marker.
export function attachMedicationBridge(doc, onSelection) {
  const pending = new WeakMap();
  let disposed = false;
  function capture(event) {
    const button = event.target?.closest?.(giveSelector);
    if (!button || button.closest("[hidden], [inert], dialog:not([open])")) return;
    const med = medicationForButton(button);
    if (med) pending.set(event, selection(button, med));
  }
  function confirm(event) {
    const picked = pending.get(event);
    if (!picked) return;
    pending.delete(event);
    const recorded = doc.querySelector(
      consoleSelector +
        ' button.in-chart[data-drill="act-' +
        picked.id +
        '"]:disabled [aria-label="Recorded"]',
    );
    if (!recorded) return;
    queueMicrotask(() => {
      if (!disposed && doc.defaultView) onSelection(picked);
    });
  }
  doc.addEventListener("click", capture, { capture: true, passive: true });
  doc.addEventListener("click", confirm, { passive: true });
  return () => {
    disposed = true;
    doc.removeEventListener("click", capture, true);
    doc.removeEventListener("click", confirm);
  };
}
