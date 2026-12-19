// DEV location picker. Read the running game's menus and follow their normal
// buttons so each destination honors the current signed build's availability.
function frameDocument(frame) {
  const doc = frame?.contentDocument;
  if (!doc || !frame.isConnected) throw Error("The game view closed. Open it again to choose a place.");
  return doc;
}
const $ = (doc, selector) => doc.querySelector(selector);
const all = (doc, selector) => Array.from(doc.querySelectorAll(selector));
const clean = (s) =>
  String(s ?? "")
    .replace(/\s+/g, " ")
    .trim();
function title(button) {
  const root = button.querySelector("span") ?? button;
  return (
    clean(
      [...root.childNodes]
        .filter((n) => n.nodeType === 3)
        .map((n) => n.textContent)
        .join(""),
    ) || clean(root.textContent)
  );
}
function press(button) {
  if (!button || button.disabled)
    throw Error("That location is unavailable in this game build. Refresh the list.");
  button.click();
}
function change(element, value) {
  element.value = String(value);
  element.dispatchEvent(new element.ownerDocument.defaultView.Event("change", { bubbles: true }));
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function ready(frame) {
  const limit = Date.now() + 90000;
  while (Date.now() < limit) {
    const doc = frameDocument(frame);
    if ($(doc, "#menu[open] #sheet #case-list")) return doc;
    if ($(doc, "#calls")?.onclick) {
      open(doc, "calls");
      if ($(doc, "#menu[open] #sheet #case-list")) return doc;
    }
    await wait(80);
  }
  throw Error("The district did not finish loading. Restart the game view.");
}
function open(doc, menu) {
  if ($(doc, "#menu[open]")) press($(doc, "#close"));
  press($(doc, "#" + menu));
}
function pauseSubmenu(doc, action) {
  open(doc, "pause");
  press($(doc, '#sheet [data-action="' + action + '"]'));
}
function destinations(doc) {
  open(doc, "stops");
}
function expandStops(doc, index = "") {
  const target = '#matches [data-site="' + index + '"]';
  for (let page = 0; page < 80 && (!index || !$(doc, target)); page++) {
    const more = $(doc, "#matches [data-more]");
    if (!more) break;
    press(more);
  }
  return $(doc, target);
}
function water(doc) {
  destinations(doc);
  press($(doc, '#sheet [data-action="around"]'));
}
function buildings(doc, kind) {
  if (!$(doc, '#menu[open] #sheet [data-rescue="places"]')) open(doc, "calls");
  press($(doc, '#sheet [data-rescue="places"]'));
  const filter = $(doc, '#sheet select[aria-label="Filter building type"]');
  if (kind && filter && Array.from(filter.options).some((o) => o.value === kind)) change(filter, kind);
}
function ensureLake(doc, number) {
  const show = $(doc, "#sheet [data-launches]");
  if (show?.getAttribute("aria-expanded") !== "true") press(show);
  const selector = '#lake-results [data-shore="' + number + '"]';
  for (let i = 0; i < 300 && !$(doc, selector); i++) {
    const more = $(doc, "#lake-results [data-more-lakes]");
    if (!more) break;
    press(more);
  }
  return $(doc, selector);
}
function turnPage(doc, page) {
  const input = $(doc, "#sheet .pb-pager input");
  if (!input || Number(input.max) < page)
    throw Error("This interior is unavailable. Refresh the game list.");
  if (Number(input.value) !== page) change(input, page);
}
function followLabel(button) {
  return clean(button?.getAttribute("aria-label")).replace(/^Enter /i, "");
}
async function indexBuildings(doc, frame, add) {
  const pages = Number($(doc, "#sheet .pb-pager input")?.max ?? 0);
  if (!Number.isSafeInteger(pages) || pages < 1 || pages > 20000) return;
  // Building IDs are private to the game's simulation. Each fresh launch
  // starts in the same position. Remember its built-in ordering, then verify
  // the label at that position again before opening the real game interior.
  const pageSize = all(doc, "#sheet .pb-list [data-follow]").length;
  for (let page = 1; page <= pages; page++) {
    if (page % 60 === 0) {
      await wait(0);
      if (!frame.isConnected || frame.contentDocument !== doc) return;
    }
    turnPage(doc, page);
    for (const button of all(doc, "#sheet .pb-list [data-follow]")) {
      const pos = Number(button.dataset.follow),
        label = followLabel(button);
      if (!Number.isInteger(pos) || pos < 0 || pos >= pageSize || !label) continue;
      const rank = (page - 1) * pageSize + pos + 1;
      const caption = label + " · #" + rank;
      add(
        "interior-" + rank,
        caption,
        "Building interiors",
        (d) => {
          buildings(d);
          turnPage(d, page);
          const target = $(d, '#sheet .pb-list [data-follow="' + pos + '"]');
          if (followLabel(target) !== label)
            throw Error("The building list changed. Refresh locations and select it again.");
          press(target);
        },
        "Look around the practice interior. Return to the building map to visit another.",
      );
    }
  }
}
export async function discoverPlaces(frame) {
  const doc = await ready(frame),
    entries = [],
    seen = new Set();
  function add(id, title, category, launch, hint) {
    if (!title || seen.has(id)) return;
    seen.add(id);
    entries.push({
      id: "place-" + id,
      title,
      category,
      kind: "play",
      hash: "calls",
      async activate(frame, notify = () => {}) {
        const view = await ready(frame);
        await launch(view);
        notify(hint);
      },
    });
  }
  try {
    if ($(doc, '#sheet [data-rescue="places"]')) {
      buildings(doc);
      const picker = $(doc, '#sheet select[aria-label="Filter building type"]');
      for (const option of Array.from(picker?.options ?? [])) {
        const kind = option.value;
        const label = clean(option.textContent);
        add(
          "buildings-" + (kind || "all"),
          label,
          "Building interiors",
          (d) => buildings(d, kind),
          "Choose a footprint or page through the list. Enter opens that building’s practice interior.",
        );
      }
      await indexBuildings(doc, frame, add);
      if (!frame.isConnected || frame.contentDocument !== doc) return entries;
    }
    destinations(doc);
    for (const b of all(doc, "#sheet #matches [data-visit]")) {
      const index = b.dataset.visit;
      if (!/^\d+$/.test(index)) continue;
      const label =
        clean(b.closest(".stop-row")?.querySelector("small")?.textContent).replace(/ · completed$/i, "") ||
        clean(b.getAttribute("aria-label")).replace(/^View | in free drive$/gi, "");
      add(
        "visit-" + index,
        label,
        "Landmarks",
        (d) => {
          destinations(d);
          const button = $(d, '#sheet #matches [data-visit="' + index + '"]');
          const current = clean(button?.closest(".stop-row")?.querySelector("small")?.textContent).replace(
            / · completed$/i,
            "",
          );
          if (current && current !== label)
            throw Error("The landmark list changed. Refresh the game view.");
          press(button);
        },
        "Free drive starts by the landmark. Look around or launch the Scout drone from the fleet menu.",
      );
    }
    for (const b of all(doc, "#sheet #scenic [data-action]")) {
      const action = b.dataset.action;
      if (!/^[a-z0-9-]+$/.test(action)) continue;
      add(
        "scenic-" + action,
        title(b),
        "Roads & parks",
        (d) => {
          destinations(d);
          press($(d, '#sheet #scenic [data-action="' + action + '"]'));
        },
        "Use the game’s look controls to explore this stop.",
      );
    }
    expandStops(doc);
    for (const b of all(doc, "#matches [data-site]")) {
      const index = b.dataset.site,
        label = title(b);
      if (
        !/^\d+$/.test(index) ||
        !/^Intersection(?: · completed)?$/i.test(clean(b.querySelector("small")?.textContent))
      )
        continue;
      add(
        "route-" + index,
        label,
        "Intersection routes",
        (d) => {
          destinations(d);
          const stop = expandStops(d, index);
          if (!stop || title(stop) !== label)
            throw Error("This route changed. Refresh locations and select it again.");
          press(stop);
        },
        "Follow the game’s GPS to this practice intersection.",
      );
    }
    add(
      "stops",
      "Search all practice destinations",
      "District map",
      destinations,
      "Search a street or stop. View jumps to a named destination. Other stops start a GPS route.",
    );
    if ($(doc, '#sheet [data-action="atlas"]'))
      add(
        "atlas",
        "Pick a district map point",
        "District map",
        (d) => {
          destinations(d);
          press($(d, '#sheet [data-action="atlas"]'));
        },
        "Choose a map point to preview a location or start a route.",
      );
    if ($(doc, '#sheet [data-action="around"]')) {
      water(doc);
      for (const b of all(doc, "#sheet [data-outing]")) {
        const name = b.dataset.outing;
        if (!/^[a-z0-9-]+$/.test(name)) continue;
        add(
          "outing-" + name,
          title(b),
          "Neighborhoods",
          (d) => {
            water(d);
            press($(d, '#sheet [data-outing="' + name + '"]'));
          },
          "This visit uses the neighborhood’s simulated time and weather.",
        );
      }
      const show = $(doc, "#sheet [data-launches]");
      if (show) {
        press(show);
        add(
          "lakes",
          "Explore every lake and pond",
          "Waterfront",
          (d) => {
            water(d);
            press($(d, "#sheet [data-launches]"));
          },
          "Find a waterway by name or road and use Visit to start at its shore.",
        );
        const moreSelector = "#lake-results [data-more-lakes]";
        for (let page = 0; page < 300 && $(doc, moreSelector); page++) {
          press($(doc, moreSelector));
          if (page % 8 === 7) await wait(0);
          if (frameDocument(frame) !== doc) return entries;
        }
      }
      for (const b of all(doc, "#sheet [data-shore]")) {
        const id = b.dataset.shore;
        if (!/^\d+$/.test(id)) continue;
        add(
          "shore-" + id,
          title(b),
          "Waterfront",
          (d) => {
            water(d);
            press(ensureLake(d, id));
          },
          "Explore the shoreline. Use the boat control where available.",
        );
      }
    }
    for (const [action, attr, category] of [
      ["shops", "local-shop", "Local shops"],
      ["cabinets", "cabinet", "Arcade stops"],
    ]) {
      open(doc, "pause");
      const button = $(doc, '#sheet [data-action="' + action + '"]');
      if (!button) continue;
      press(button);
      for (const b of all(doc, "#sheet [data-" + attr + "]")) {
        const id = b.getAttribute("data-" + attr);
        if (!/^[a-z0-9-]+$/i.test(id)) continue;
        add(
          action + "-" + id,
          title(b),
          category,
          (d) => {
            pauseSubmenu(d, action);
            press($(d, "#sheet [data-" + attr + '="' + id + '"]'));
          },
          "Look around on foot. Your vehicle stays parked.",
        );
      }
    }
  } finally {
    if (frame.isConnected && frame.contentDocument === doc && $(doc, "#calls")) open(doc, "calls");
  }
  return entries;
}
