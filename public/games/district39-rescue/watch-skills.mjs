// DEV catalog adapter for the signed public game. Read only the rendered
// Dispatch menu on discovery; activate with normal UI on a new public iframe.
// No source injection, score/profile editing, private build hooks, or hidden
// function calls. Direct hashes below are native supported launch points.
const PRACTICE = new Set([
  "garageImpact",
  "plantFire",
  "blockFire",
  "houseFire",
  "minibike",
  "crewCheck",
  "crash",
  "cat",
  "fire",
  "trapped",
  "roof",
  "mayday",
  "extrication",
  "barrier",
  "rollover",
  "plane",
  "water",
  "speed",
  "bank",
  "ground",
  "air",
  "load",
  "bag",
]);
const MOVIES = [
  ["truck", "Inspect the rig"],
  ["wash", "Wash the rig"],
  ["stretcher", "Clean the stretcher"],
  ["oxygen", "Check oxygen"],
  ["stock", "Restock supplies"],
  ["narc", "Narcotics count"],
  ["sweep", "Sweep the bay"],
  ["mop", "Mop the floor"],
  ["blower", "Blow out the bay"],
  ["laundry", "Fold the laundry"],
  ["trash", "Take out trash"],
  ["toilet", "Scrub the toilet"],
];
const SPECIAL = [
  ["arch", "Sky 39 · Helicopter flight"],
  ["drone", "Scout T3 · Drone flight"],
  ["tiller", "Tiller driver practice"],
  ["ladder-station", "Ladder practice · Station"],
  ["ladder-tower", "Ladder practice · Water tower"],
  ["ladder-evergreen", "Ladder practice · Evergreen"],
  ["holiday-lights", "Holiday lights · Ladder"],
  ["tow-bbq", "Tow practice · BBQ trailer"],
  ["tow-cargo", "Tow practice · Cargo trailer"],
];
const text = (x) =>
  String(x ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 180);
const safeId = (x) => typeof x === "string" && /^[A-Za-z0-9_-]{1,60}$/.test(x);
const selectButtons = (doc, selector, key, val) =>
  [...doc.querySelectorAll(selector)].find((el) => el.dataset[key] === val && visible(el));
function visible(el) {
  if (!el || el.disabled || el.closest("[hidden]") || !el.getClientRects().length) return false;
  const view = el.ownerDocument.defaultView;
  if (!view) return false;
  const style = view.getComputedStyle(el);
  return style.display !== "none" && style.visibility !== "hidden";
}
function documentFor(frame) {
  const doc = frame?.contentDocument;
  if (!doc?.defaultView) throw Error("The public game iframe is not ready");
  return doc;
}
async function waitFor(frame, find, timeout = 60000, doc = documentFor(frame)) {
  const end = Date.now() + timeout;
  while (Date.now() < end) {
    if (!frame.isConnected || frame.contentDocument !== doc)
      throw Error("The game navigation changed; select the item again");
    const result = find(doc);
    if (result) return result;
    await new Promise((r) => setTimeout(r, 80));
  }
  throw Error("The expected signed game control did not become available");
}
function act(fn) {
  return async (frame, notify = () => {}) => {
    try {
      await fn(frame, notify);
    } catch (error) {
      notify(error?.message || "The selected game activity could not open.");
    }
  };
}
const nativeButton = (doc, key) => selectButtons(doc, "#sheet button[data-rescue]", "rescue", key);
function pickAction(selectId, opt, command) {
  return act(async (frame, notify) => {
    notify("Opening the game's native selection…");
    const { select } = await waitFor(frame, (doc) => {
      const select = doc.querySelector("#" + selectId),
        button = nativeButton(doc, command);
      return visible(select) && button ? { select, button } : null;
    });
    if (![...select.options].some((x) => x.value === opt))
      throw Error("This activity isn't available in the currently published game.");
    // Use the existing select and normal dispatched change/input events, not the
    // game's private lexical functions. No save changes or choice submission
    // happen until the explicitly requested native activity button is pressed.
    select.value = opt;
    for (const name of ["input", "change"])
      select.dispatchEvent(new select.ownerDocument.defaultView.Event(name, { bubbles: true }));
    // A native selection listener may have replaced a menu node.
    const requested = await waitFor(frame, (doc) => nativeButton(doc, command), 10000);
    requested.click();
    notify("");
  });
}
function quickAction(key) {
  return act(async (frame, notify) => {
    notify("Opening the native game activity…");
    const button = await waitFor(frame, (doc) => nativeButton(doc, key));
    button.click();
    notify("");
  });
}
function choreAction(key) {
  return act(async (frame, notify) => {
    notify("Opening Station chores…");
    const doc = documentFor(frame);
    // The normal public Laurel launcher starts a free-driving scene without
    // an active call. Open the pause sheet, then use its built-in duty button.
    let duty = await waitFor(
      frame,
      (d) => {
        const task = selectButtons(d, "#ss-duty button[data-task]", "task", key);
        if (task) return { task };
        const profile = selectButtons(d, "#ss-duty button[data-action]", "action", "start");
        if (profile) return { profile };
        const direct = selectButtons(d, "button[data-action]", "action", "duties");
        if (direct) return { button: direct, ready: true };
        const pause = d.querySelector("button#pause");
        return visible(pause) && !d.querySelector("dialog[open]") ? { button: pause, ready: false } : null;
      },
      60000,
      doc,
    );
    if (!duty.task && !duty.profile) {
      if (!duty.ready) {
        duty.button.click();
        duty = {
          button: await waitFor(
            frame,
            (d) => selectButtons(d, "button[data-action]", "action", "duties"),
            30000,
            doc,
          ),
        };
      }
      duty.button.click();
    }
    const taskOrProfile = () =>
      waitFor(
        frame,
        (d) => {
          const task = selectButtons(d, "#ss-duty button[data-task]", "task", key);
          if (task) return { task };
          const profile = selectButtons(d, "#ss-duty button[data-action]", "action", "start");
          return profile ? { profile } : null;
        },
        45000,
        doc,
      );
    let result = duty.task || duty.profile ? duty : await taskOrProfile();
    if (result.profile) {
      notify(
        "Choose or confirm your responder in the game's own screen, then Start shift. The selected movie will open automatically.",
      );
      // Never select, save, or confirm the player's profile for them.
      const task = await waitFor(
        frame,
        (d) => selectButtons(d, "#ss-duty button[data-task]", "task", key),
        120000,
        doc,
      );
      result = { task };
    }
    result.task.click();
    notify("");
  });
}
const labelFor = (b) => text(b.innerText || b.textContent);
// Current DOM is the source of truth for release-dependent cases/drills/scenes.
// The fixed chore IDs and skill hashes are native launchers from the signed
// release manifest/code. Native UI confirmation still governs activation.
export async function discoverSkills(frame) {
  const doc = documentFor(frame);
  const cases = [...(doc.querySelector("#case-list")?.options ?? [])].map((o) => ({
    value: o.value,
    title: text(o.textContent),
  }));
  const drills = [...(doc.querySelector("#drill-list")?.options ?? [])].map((o) => ({
    value: o.value,
    title: text(o.textContent),
  }));
  const nodes = [...doc.querySelectorAll("#sheet h3,#sheet button[data-rescue]")];
  const quick = [];
  let section = "Dispatch";
  for (const node of nodes) {
    if (node.tagName === "H3") {
      section = text(node.textContent) || section;
      continue;
    }
    const key = node.dataset.rescue,
      title = labelFor(node);
    if (safeId(key) && title) quick.push({ key, title, section });
  }
  const has = (key) => quick.some((x) => x.key === key);
  const result = [];
  const add = (entry) => {
    if (!result.some((x) => x.id === entry.id)) result.push(entry);
  };
  const play = (id, title, category, hash, activate) =>
    add({ id, title, category, kind: "play", hash, ...(activate ? { activate } : {}) });
  if (cases.length && has("medical"))
    for (const c of cases) {
      if (!safeId(c.value) || !c.title) continue;
      play("ems-" + c.value, c.title, "EMS scenes", "calls", pickAction("case-list", c.value, "medical"));
      if (has("respond"))
        play(
          "respond-ems-" + c.value,
          c.title + " · Respond by GPS",
          "EMS dispatch",
          "calls",
          pickAction("case-list", c.value, "respond"),
        );
    }
  if (drills.length && has("training"))
    for (const drill of drills) {
      if (!safeId(drill.value) || !drill.title) continue;
      play(
        "protocol-" + drill.value,
        drill.title,
        "Protocol skills",
        "calls",
        pickAction("drill-list", drill.value, "training"),
      );
      if (has("respond-drill"))
        play(
          "respond-protocol-" + drill.value,
          drill.title + " · Respond by GPS",
          "Protocol dispatch",
          "calls",
          pickAction("drill-list", drill.value, "respond-drill"),
        );
    }
  for (const { key, title, section } of quick) {
    if (
      [
        "medical",
        "respond",
        "training",
        "respond-drill",
        "places",
        "board",
        "cancel",
        "confirm",
        "continue",
        "return-drive",
        "retry",
        "end-training",
        "bedside",
      ].includes(key)
    )
      continue;
    if (PRACTICE.has(key)) {
      const category =
        section === "Police"
          ? "Police scenes"
          : section === "Fire & rescue"
            ? "Fire & rescue"
            : section === "Roadside response"
              ? "Roadside scenes"
              : "EMS skills";
      play("practice-" + key, title, category, "practice-" + key);
    } else if (key === "respond-random" || key === "random") {
      play(
        "dispatch-" + key,
        key === "random" ? "Random quick practice" : "Take the next dispatch",
        "Dispatch",
        "calls",
        quickAction(key),
      );
    } else if (cases.length) {
      // A later signed release can add a new native Dispatch button. Do not
      // invent an unsupported practice hash; use that rendered button instead.
      play(
        "native-" + key,
        title,
        section === "Police"
          ? "Police scenes"
          : section === "Fire & rescue"
            ? "Fire & rescue"
            : "Game scenes",
        "calls",
        quickAction(key),
      );
    }
  }
  // These native injury hash variants use the game's specific injuries rather
  // than a scene list index; include only when matching native case exists.
  for (const [injury, name] of [
    ["ankle", "Broken ankle"],
    ["laceration", "Large laceration"],
  ]) {
    if (cases.some((c) => c.title === name))
      play("practice-" + injury, name + " · Direct skill", "EMS skills", "practice-" + injury);
  }
  for (const [hash, title] of SPECIAL) play("skill-" + hash, title, "Apparatus & flight", hash);
  for (const [key, title] of MOVIES)
    add({
      id: "chore-" + key,
      title,
      category: "Station chore movies",
      kind: "watch",
      hash: "laurel-mill",
      activate: choreAction(key),
    });
  return result;
}
