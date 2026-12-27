import { type CheckFrequency, scheduledTemplate, validateSchedule } from "./schedule";
import { PASSFAIL_OPTS, STOCK_OPTS } from "./template";
import type { UnitSpec } from "./units";
import { failedResult } from "./expiration";

type Answer = {
  itemKey: string; status: string | null; comment: string; numericValue: number | null;
  amountAdded: number | null;
};

// Enforce the same required responses for the browser and the signed API.
// A crew member can document an exception without being forced to mark a pass.
export function inspectionError(unit: UnitSpec, frequency: CheckFrequency, items: Answer[]) {
  const error = validateSchedule(unit, frequency, items);
  if (error) return error;
  const answers = new Map(items.map(row => [row.itemKey, row]));
  for (const group of scheduledTemplate(unit, frequency)) {
    for (const item of group.items) {
      if (item.responseType === "tire_psi") {
        for (const position of unit.tires) {
          const tire = answers.get("tire_" + position.key);
          if (tire?.numericValue == null) return "Enter tire pressure for " + position.label + ".";
          if ((tire.numericValue < position.minPsi || tire.numericValue > position.maxPsi) && !tire.comment.trim()) {
            return "Explain the pressure reading for " + position.label + ".";
          }
        }
        continue;
      }
      if (item.responseType === "repeatable_numeric") {
        const rows = items.filter(row => row.itemKey.startsWith(item.itemKey + "_"));
        if (rows.some(row => row.numericValue == null)) return "Enter the reading for " + item.label + " or remove the blank entry.";
        continue;
      }
      const answer = answers.get(item.itemKey);
      if (item.optional && !answer?.status && answer?.numericValue == null) continue;
      if (!answer) return "Missing check for " + item.label + ".";
      if (item.responseType === "numeric") {
        if (item.required && answer.numericValue == null) return "Enter a reading for " + item.label + ".";
        continue;
      }
      const status = answer.status;
      const choices: readonly string[] = item.responseType === "passfail" ? (item.options ?? PASSFAIL_OPTS)
        : item.responseType === "stock" ? STOCK_OPTS : item.statuses;
      if (!status || !choices.includes(status)) return "Select a result for " + item.label + ".";
      const comment = item.responseType === "passfail" ? ["Issue Noted", "Fail"].includes(status)
        : item.responseType === "stock" ? ["Low", "Missing", "Expired", "Not Checked"].includes(status)
        : item.commentRequiredOn.includes(status);
      if (comment && !answer.comment.trim()) return "Add a note for " + item.label + ".";
      if ((item.responseType === "stock" && status === "Restocked" ||
        item.responseType === "fluid" && item.amountRequiredOn.includes(status)) && !(Number(answer.amountAdded) > 0)) {
        return "Enter the quantity added for " + item.label + ".";
      }
    }
  }
  return null;
}

export function needsReview(status: string | null) {
  return failedResult(status) || (!!status && ["Not Checked", "Expiring Soon", "Low", "Issue", "Due soon", "Unknown date"].includes(status));
}
