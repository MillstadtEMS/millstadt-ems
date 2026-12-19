// District 39 simulation menu data only. No medication orders or dose calculations.
// Names and pages come from the game's own Ten-Eight phone index. Drill labels
// and availability come from the separate Adult ALS Meds menu, including the
// "slow" override. Being offered a choice does not mean the game accepts it.
export const MEDICATION_SOURCE = Object.freeze({
  title: "Southwestern Illinois EMS · Ten-Eight · Clinical Guidelines",
  edition: "March 2026",
  build: "593e617c",
  game: "/games/street-shift/index.html",
  index: "appendix-medication-formulary",
  pages: 702,
  gameSha256: "c4c640c7c763c2209e20ee31af661e836e1b0f5197c7809a90059c2f65f314db",
});

// Follow the game's own discrepancy warnings, including its hidden p.639 heading.
export const FORMULARY = Object.freeze(
  [
    [628, "Acetaminophen"],
    [629, "Adenosine"],
    [630, "Albuterol"],
    [631, "Amiodarone"],
    [632, "Aspirin"],
    [633, "Atropine"],
    [634, "Calcium Chloride"],
    [635, "Calcium Gluconate"],
    [636, "Cefazolin"],
    [637, "Dexamethasone"],
    [638, "Dextrose 10%"],
    [639, "Index conflict · check original"],
    [640, "Diazepam"],
    [641, "Diltiazem"],
    [642, "Diphenhydramine"],
    [643, "Dobutamine"],
    [644, "Epi 1:1000"],
    [645, "Epi 1:10,000"],
    [646, "Push Dose EPI"],
    [647, "EPIDrip"],
    [648, "Esmolol"],
    [649, "Etomidate"],
    [650, "Fentanyl"],
    [651, "Glucagon"],
    [652, "Haloperidol"],
    [653, "Hydralazine"],
    [654, "Hydromorphone"],
    [655, "Hydroxocobalamin"],
    [656, "Ibuprofen"],
    [657, "Ipratropium"],
    [658, "Ketamine"],
    [659, "Ketorolac"],
    [660, "Labetalol"],
    [661, "Lactated Ringers"],
    [662, "Lidocaine"],
    [663, "Loperamide"],
    [664, "Lorazepam"],
    [665, "Magnesium Sulfate"],
    [666, "Methylprednisolone"],
    [667, "Metoprolol"],
    [668, "Midazolam"],
    [669, "Morphine"],
    [670, "Naloxone"],
    [671, "Nerve Agent kit"],
    [672, "Nicardipine"],
    [673, "Nitroglycerin"],
    [674, "Norepinephrine"],
    [675, "Ondansetron"],
    [676, "Oral Glucose"],
    [677, "Oxygen"],
    [678, "Oxytocin"],
    [679, "Phenylephrine"],
    [680, "Rocuronium"],
    [681, "Sodium Bicarb"],
    [682, "Sodium Chloride 0.9%"],
    [683, "Sodium Chloride 3%"],
    [684, "Succinylcholine"],
    [685, "Terbutaline"],
    [686, "Thiamine"],
    [687, "TXA"],
  ].map(([page, name]) =>
    Object.freeze({
      page,
      name,
      conflict: page === 639 || page === 670,
      warning: page === 639 ? "Index and heading differ" : page === 670 ? "Route fields differ" : "",
    }),
  ),
);

// These are the phone's source-page links for each scenario, not drug orders.
export const DRILL_PAGES = Object.freeze({
  racing: Object.freeze([115, 116]),
  wide: Object.freeze([121, 122]),
  slow: Object.freeze([97, 98]),
  pressure: Object.freeze([109, 111]),
  allergy: Object.freeze([109, 111]),
  collapse: Object.freeze([101, 102, 104, 106, 107]),
  arrest: Object.freeze([101, 102, 104, 106, 107]),
  silent: Object.freeze([101, 102, 103, 106, 107]),
  organized: Object.freeze([101, 102, 103, 106, 107]),
  speech: Object.freeze([91, 92, 94]),
  wheeze: Object.freeze([47]),
  reaction: Object.freeze([55, 56]),
  breathing: Object.freeze([155, 156, 670]),
  shaky: Object.freeze([61]),
  confused: Object.freeze([61, 25, 26]),
  access: Object.freeze([61, 25, 26]),
  thirst: Object.freeze([61]),
  arm: Object.freeze([127, 583]),
  injury: Object.freeze([127, 583]),
});

// "pages" contains scenario references, never inferred formulations.
export const MEDICATIONS = Object.freeze(
  [
    [
      "asa",
      "Oral aspirin",
      "aspirin",
      "oral",
      ["racing", "wide", "pressure", "allergy", "speech", "arm", "injury"],
    ],
    [
      "nitro",
      "SL nitroglycerin",
      "nitroglycerin",
      "SL",
      ["racing", "wide", "pressure", "allergy", "speech", "arm", "injury"],
    ],
    [
      "atropine",
      "IV atropine",
      "atropine",
      "IV",
      ["racing", "wide", "slow", "pressure", "allergy", "collapse", "arrest", "silent", "organized"],
    ],
    [
      "adenosine",
      "IV adenosine",
      "adenosine",
      "IV",
      ["racing", "wide", "slow", "pressure", "allergy", "collapse", "arrest", "silent", "organized"],
    ],
    [
      "epi",
      "IM epinephrine",
      "epinephrine",
      "IM",
      ["slow", "collapse", "arrest", "silent", "organized", "wheeze", "reaction", "breathing"],
    ],
    [
      "codeEpi",
      "IV / IO epinephrine",
      "epinephrine",
      "IV / IO",
      ["collapse", "arrest", "silent", "organized"],
    ],
    ["naloxone", "IN naloxone", "naloxone", "IN", ["wheeze", "reaction", "breathing"]],
    ["oral", "Oral glucose", "glucose", "oral", ["shaky", "confused", "access", "thirst"]],
    [
      "d10",
      "IV dextrose",
      "dextrose",
      "IV",
      ["speech", "shaky", "confused", "access", "thirst", "arm", "injury"],
    ],
    ["glucagon", "IM glucagon", "glucagon", "IM", ["shaky", "confused", "access", "thirst"]],
    ["neb", "Nebulized DuoNeb", "DuoNeb", "nebulized", ["wheeze", "reaction", "breathing"]],
    ["albuterol", "Nebulized albuterol", "albuterol", "nebulized", ["wheeze", "reaction", "breathing"]],
    [
      "fluid",
      "IV fluids",
      "fluids",
      "IV",
      ["slow", "speech", "shaky", "confused", "access", "thirst", "arm", "injury"],
    ],
  ].map(([id, label, name, route, cases]) =>
    Object.freeze({
      id,
      label,
      name,
      route,
      cases: Object.freeze(cases),
      pages: Object.freeze([...new Set(cases.flatMap((key) => DRILL_PAGES[key]))].sort((a, b) => a - b)),
    }),
  ),
);

export function medicationForButton(button) {
  const control = button?.closest?.("button[data-drill]");
  if (!control || control.disabled) return null;
  const action = control.dataset.drill;
  if (action === "give" || action === "check") {
    const heading = control.closest(".crew-console")?.querySelector("h3")?.textContent?.trim();
    return MEDICATIONS.find((m) => m.label === heading) ?? null;
  }
  return MEDICATIONS.find((m) => action === "act-" + m.id) ?? null;
}
export function formularyForButton(button) {
  const control = button?.closest?.("button[data-phone][data-page]");
  if (!control || control.disabled || !["page", "raw", "part"].includes(control.dataset.phone)) return null;
  return FORMULARY.find((m) => String(m.page) === control.dataset.page) ?? null;
}
