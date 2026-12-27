import { buildTemplate, type CategoryDef, type StatusItem } from "./template";
import type { UnitSpec } from "./units";

export const checkFrequencies = ["daily", "monthly", "quarterly"] as const;
export type CheckFrequency = (typeof checkFrequencies)[number];

const dates = ["All In Date", "Expiring Soon", "Expired", "Not Checked"];
const stock = ["Stocked", "Low", "Missing", "Expired", "Issue", "Not Checked"];
const review = ["Verified", "Discrepancy", "Not Checked"];

// The first option is the only normal finding. The existing status control requires
// a note and flags follow-up for every other response. Nothing is preselected.
function scheduleSection(unit: UnitSpec, frequency: CheckFrequency) {
  const title = { daily: "Daily stock and dates", monthly: "Monthly compartment review", quarterly: "Quarterly equipment and records" };
  const category = title[frequency];
  function check(key: string, label: string, options: readonly string[]): StatusItem {
    return {
      category, itemKey: `scheduled_${frequency}_${key}`, label, responseType: "status",
      statuses: [...options], commentRequiredOn: options.slice(1),
    };
  }

  if (frequency === "daily") {
    return {
      category,
      description: "Check labels and stock on the truck. Record affected items and locations.",
      items: [
        check("dates", "Medication, fluid and sterile supply dates", dates),
        check("bags", "Response bags and replacement stock", stock),
      ],
    };
  }

  if (frequency === "monthly") {
    // Only M3935 has verified compartment names. Do not use its layout as
    // evidence of stock, quantities or storage locations on other trucks.
    const zones = unit.number === "3935"
      ? [
          check("front", "Alpha and cab equipment", stock),
          check("bravo1", "Bravo 1 bags and supplies", stock),
          check("bravo3", "Side entry and Bravo 3 equipment", stock),
          check("charlie", "Charlie rear doors and loading area", stock),
          check("delta12", "Delta 1 and 2 tools and stair chair", stock),
          check("delta34", "Delta 3 supplies and Delta 4 hatch", stock),
        ]
      : [
          check("cab", "Cab equipment", stock),
          check("exterior", "Exterior compartments and response bags", stock),
          check("entry", "Side entry and rear loading area", stock),
        ];
    return {
      category,
      description: "Count against the unit’s stock list. Check dates, seals and condition in each area. Note shortages, damage and replacements.",
      items: [
        ...zones,
        check("bay", "Patient compartment cabinets and drawers", stock),
        check("dates", "Dates on all medications, fluids and supplies, including back stock", dates),
        check("counts", "Physical counts reconciled with the stock list", review),
      ],
    };
  }

  return {
    category,
    description: "Compare the truck with service and inventory records. Note any overdue work or unresolved findings.",
    items: [
      check("vehicle", "Vehicle service history and outstanding repairs", review),
      check("devices", "Monitor, suction and charger service records", review),
      check("transport", "Cot, restraints and stair chair inspection records", review),
      check("inventory", "Equipment and locations reconciled with unit inventory", review),
      check("dates", "Expiration labels checked against dated stock records", dates),
      check("followup", "Prior shortages, expired items and replacements reconciled", review),
    ],
  };
}

// Use one vehicle checklist per inspection, including on longer review cycles.
export function scheduledTemplate(unit: UnitSpec, frequency: CheckFrequency): CategoryDef[] {
  return [...buildTemplate(unit), scheduleSection(unit, frequency)];
}

export function validateSchedule(
  unit: UnitSpec,
  frequency: CheckFrequency,
  items: readonly { itemKey: string; status: string | null; comment: string }[],
): string | null {
  if (!checkFrequencies.includes(frequency)) return "Select a valid check frequency.";
  const required = new Map(scheduleSection(unit, frequency).items.map(item => [item.itemKey, item]));
  const seen = new Set<string>();
  for (const answer of items) {
    if (seen.has(answer.itemKey)) return "A check item was submitted twice.";
    seen.add(answer.itemKey);
    if (!answer.itemKey.startsWith("scheduled_")) continue;
    const field = required.get(answer.itemKey);
    if (!field) return "A check item does not match this unit or frequency.";
    if (!answer.status || !field.statuses.includes(answer.status)) return `Select a result for ${field.label}.`;
    if (field.commentRequiredOn.includes(answer.status) && !answer.comment.trim()) {
      return `Add a note for ${field.label}.`;
    }
    required.delete(answer.itemKey);
  }
  const missing = required.values().next().value;
  return missing ? `Select a result for ${missing.label}.` : null;
}
