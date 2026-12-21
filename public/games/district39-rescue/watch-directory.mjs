import { connectResponders } from "../district39-responders/selector.mjs";
import { connectProtocols } from "./protocol-install.mjs";
import { PROTOCOLS } from "./protocol-index.mjs";
import { CASE_REPLAYS } from "./watch-cases.mjs";
import { FORMULARY, MEDICATIONS } from "./medication-catalog.mjs";
import { connectMedications } from "./medication-host.mjs";
// Installed after the existing DEV flight gate succeeds. Only public files and
// the game's normal menu actions are used in this catalog.
import { getPracticeHomes } from "./rescue-homes.mjs";
import { REPLAYS } from "./rescue-replay.mjs";
import { discoverSkills } from "./watch-skills.mjs";
import { discoverPlaces } from "./watch-places.mjs";
import { discoverRoads } from "./watch-roads.mjs";

const publicGame = "/games/street-shift/index.html";
const folder = "/games/district39-rescue/";
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
function node(tag, text, cls) {
  const n = document.createElement(tag);
  if (text) n.textContent = text;
  if (cls) n.className = cls;
  return n;
}
function button(text, click, cls) {
  const n = node("button", text, cls);
  n.type = "button";
  n.onclick = click;
  return n;
}
function makeFrame(src, title, cls) {
  const f = node("iframe", null, cls);
  f.src = src;
  f.title = title;
  f.allow = "gamepad; fullscreen";
  f.referrerPolicy = "no-referrer";
  return f;
}
function basics() {
  const entries = [];
  for (const [hash, title] of Object.entries({
    calls: "Dispatch and calls",
    protocols: "Protocol library",
    "ten-eight": "Ten Eight",
    "ten-eight-360": "360° scene",
    response: "Respond to a call",
    drone: "Scout drone",
    arch: "ARCH flight",
    tiller: "Tiller",
    "ladder-tower": "Aerial ladder at the tower",
    "ladder-station": "Aerial ladder at the station",
    "ladder-evergreen": "Evergreen ladder",
    "tow-cargo": "Cargo tow",
    "tow-bbq": "BBQ tow",
    "holiday-lights": "Holiday lights",
  })) {
    entries.push({ id: "open-" + hash, title, category: "Game menus and units", hash, kind: "play" });
  }
  for (const hash of [
    "elm-junction",
    "elm-courts",
    "west-laurel",
    "laurel-mill",
    "south-main",
    "west-white",
    "pool",
    "zion-playground",
    "pool-gate",
    "pool-deck",
    "ems-laurel",
    "ems-breese",
    "ems-alley",
    "imbs-station",
    "roachtown",
    "nollmann",
    "sunflower",
    "north-163",
    "floraville",
    "firehouse",
    "firehouse-white",
    "white-stop",
    "josiah-stop",
    "adderly-stop",
    "josiah",
    "rocket-park",
    "ballfields",
    "lake-audrey",
    "evergreen",
    "benham",
    "trails",
    "coronation",
    "elm-park",
    "east-laurel",
    "158-in",
    "158-back",
    "alpine",
    "kropp",
    "circle-k",
    "four-way",
    "east-white",
    "caseys",
  ]) {
    entries.push({
      id: "view-" + hash,
      title: hash
        .split("-")
        .map((s) => (s === "ems" ? "EMS" : s[0].toUpperCase() + s.slice(1)))
        .join(" "),
      category: "Scenic views",
      hash,
      kind: "play",
    });
  }
  return entries;
}
function matches(entry, term) {
  const label = [entry.title, entry.category, entry.hash, entry.id]
    .join(" ")
    .toLowerCase()
    .replaceAll("-", " ");
  return term
    .toLowerCase()
    .replaceAll("-", " ")
    .trim()
    .split(/\s+/)
    .every((w) => label.includes(w));
}
export function installDirectory({ build }) {
  if (document.getElementById("d39-watch-root")) return;
  const host = node("div");
  host.id = "d39-watch-root";
  host.style.cssText =
    "position:fixed;z-index:9998;right:max(12px,env(safe-area-inset-right));bottom:max(18px,env(safe-area-inset-bottom));pointer-events:auto";
  const root = host.attachShadow({ mode: "open" });
  const sheet = document.createElement("link");
  sheet.rel = "stylesheet";
  sheet.href = folder + "watch.css";
  root.append(sheet);
  const open = button("☰  Scene list", openList, "launch");
  open.setAttribute("aria-haspopup", "dialog");
  const modal = node("dialog");
  modal.setAttribute("aria-label", "District 39 scene list");
  const top = node("div", null, "top"),
    topText = node("div", null, "toptext");
  const eyebrow = node("small", "DEV " + build + "  /  PUBLIC GAME"),
    title = node("h1", "Scene list");
  const close = button("Back to flight", closeList),
    back = button("‹ List", backToIndex, "accent");
  const lock = button("Lock", () => location.replace("/dev"), "lock");
  topText.append(eyebrow, title);
  top.append(back, topText, close, lock);
  const finder = node("div", null, "finder"),
    filters = node("div", null, "filters");
  const input = node("input");
  input.type = "search";
  input.placeholder = "Find a place, a skill or a call";
  input.setAttribute("aria-label", "Search the scene list");
  const category = node("select");
  category.setAttribute("aria-label", "Category");
  const only = button("Watch only", () => {
    watch = !watch;
    only.setAttribute("aria-pressed", String(watch));
    reset();
  });
  only.setAttribute("aria-pressed", "false");
  filters.append(input, category, only);
  const info = node("div", null, "info"),
    meta = node("span"),
    retry = button("Reload list", () => scan());
  meta.setAttribute("role", "status");
  info.append(meta, retry);
  const results = node("div", null, "results");
  results.setAttribute("role", "list");
  const nav = node("div", null, "nav"),
    prev = button("‹ Previous", () => {
      page--;
      render(true);
    }),
    pages = node("span"),
    next = button("Next ›", () => {
      page++;
      render(true);
    });
  nav.append(prev, pages, next);
  finder.append(filters, info, results, nav);
  const viewer = node("div", null, "viewer"),
    message = node("div", null, "note");
  message.setAttribute("role", "status");
  const stage = node("div", null, "stage"),
    forward = button("Next ›", () => {
      if (active < selection.length - 1) launch(active + 1);
    });
  top.insertBefore(forward, close);
  viewer.append(message, stage);
  modal.append(top, finder, viewer);
  root.append(open, modal);
  document.body.append(host);

  const common = [
    {
      id: "district39-mission-lab",
      title: "Mission lab · Bug test · 150 EMS calls",
      category: "Game menus and units",
      kind: "play",
      url: "/games/district-39-lab/index.html#test",
    },
    ...REPLAYS.map((s) => ({ ...s, kind: "watch", replay: s.id })),
    {
      id: "rescue",
      title: "Rescue Shift · Dispatch desk",
      category: "Game menus and units",
      kind: "play",
      url: folder + "index.html",
    },
    ...CASE_REPLAYS.map((s) => ({ ...s, kind: "watch", replay: s.id })),
    ...FORMULARY.map((f) => ({
      id: "med-" + f.page,
      title: f.name + " · p. " + f.page,
      category: "Medication library",
      kind: f.conflict ? "play" : "watch",
      url: folder + "medications.html?page=" + f.page,
    })),
    ...MEDICATIONS.map((m) => ({
      id: "drill-med-" + m.id,
      title: m.label,
      category: "Drill medications",
      kind: "watch",
      url: folder + "medications.html?id=" + m.id,
    })),
    ...PROTOCOLS.map((p) => ({
      id: "topic-" + p.id,
      title: p.title,
      category: "Ten-Eight protocols",
      kind: "play",
      url: folder + "protocols.html?topic=" + encodeURIComponent(p.id),
    })),
    ...basics(),
  ];
  if (globalThis.streetShiftDev?.exercises) {
    for (const [exercise, title] of Object.entries({
      bay: "Apparatus bay",
      turn: "Turn practice",
      tour: "Street tour",
      map: "District map",
    })) {
      common.push({
        id: "dev-" + exercise,
        title,
        category: "DEV flight exercises",
        exercise,
        kind: "play",
      });
    }
  }
  const residences = getPracticeHomes().map((h) => ({
    id: h.id,
    title: h.label + " · " + h.id.replace("home-", "Home "),
    category: "Residential fire locations",
    kind: "watch",
    replay: "house-3",
    homeId: h.id,
  }));
  const batch = 48;
  let entries = [],
    selection = [],
    page = 0,
    active = -1,
    watch = false,
    serial = 0,
    savedScroll = 0,
    probe = null,
    loaded = false,
    loading = false,
    warning = "";
  function fill() {
    const current = category.value;
    const counts = new Map();
    for (const s of entries) counts.set(s.category, (counts.get(s.category) || 0) + 1);
    category.replaceChildren(new Option("All categories", ""));
    for (const [k, n] of counts) category.add(new Option(k + " · " + n, k));
    category.value = counts.has(current) ? current : "";
    render();
  }
  function reset() {
    page = 0;
    render(true);
  }
  function render(start = false) {
    const scroll = start ? 0 : results.scrollTop;
    selection = entries.filter(
      (e) =>
        (!watch || e.kind === "watch") &&
        (!category.value || e.category === category.value) &&
        matches(e, input.value),
    );
    page = Math.min(Math.max(0, page), Math.max(0, Math.ceil(selection.length / batch) - 1));
    meta.textContent =
      selection.length.toLocaleString("en-US") +
      " matches · " +
      (loading ? "Reading public game menus…" : warning || "Watch a replay or open the game scene");
    retry.disabled = loading;
    results.replaceChildren();
    const offset = page * batch;
    selection.slice(offset, offset + batch).forEach((s, i) => {
      const row = node("div");
      row.setAttribute("role", "listitem");
      const item = button("", () => launch(offset + i), "item");
      const copy = node("span");
      copy.append(node("small", s.category), node("strong", s.title));
      item.append(
        copy,
        node("b", s.kind === "watch" ? "▶ Watch" : "Open ›", s.kind === "watch" ? "watch" : ""),
      );
      row.append(item);
      results.append(row);
    });
    if (!selection.length)
      results.append(node("p", "No matches. Try a shorter name or choose All categories."));
    prev.disabled = !page;
    next.disabled = (page + 1) * batch >= selection.length;
    pages.textContent = (selection.length ? page + 1 : 0) + " / " + Math.ceil(selection.length / batch);
    nav.hidden = selection.length <= batch;
    results.scrollTop = scroll;
  }
  input.oninput = reset;
  category.onchange = reset;
  let disposeMeds, disposeBooks, disposeResponders;
  function stop() {
    disposeResponders?.();
    disposeResponders = null;
    disposeBooks?.();
    disposeBooks = null;
    disposeMeds?.();
    disposeMeds = null;
    serial++;
    probe?.remove();
    probe = null;
    loading = false;
    stage.replaceChildren();
  }
  function openList() {
    if (modal.open) return;
    if (!entries.length) entries = [...common, ...residences];
    modal.showModal();
    backToIndex();
  }
  function closeList() {
    stop();
    modal.close();
    open.focus({ preventScroll: true });
  }
  function backToIndex() {
    stop();
    viewer.hidden = true;
    finder.hidden = false;
    forward.hidden = true;
    back.hidden = true;
    title.textContent = "Scene list";
    active = -1;
    fill();
    results.scrollTop = savedScroll;
    if (!loaded) scan();
  }
  modal.addEventListener("cancel", (e) => {
    e.preventDefault();
    if (active >= 0) backToIndex();
    else closeList();
  });
  window.addEventListener("message", (e) => {
    if (
      e.origin === location.origin &&
      ["district39-rescue-exit", "district39-medication-exit", "district39-protocol-exit", "district39-missions-exit"].includes(
        e.data?.type,
      ) &&
      e.source === stage.querySelector("iframe")?.contentWindow
    )
      backToIndex();
  });
  async function scan() {
    if (loading) return;
    loading = true;
    warning = "";
    loaded = false;
    const ticket = ++serial;
    render();
    const frame = makeFrame(publicGame + "#calls", "Reading current game options", "probe");
    frame.inert = true;
    frame.tabIndex = -1;
    frame.setAttribute("aria-hidden", "true");
    probe = frame;
    modal.append(frame);
    const discovered = [];
    try {
      const until = performance.now() + 75000;
      while (!frame.contentDocument?.querySelector("#case-list option")) {
        if (ticket !== serial) return;
        if (performance.now() > until) throw Error("The game menus took too long to open.");
        const doc = frame.contentDocument;
        const intro = doc?.getElementById("street-intro");
        if (
          doc?.getElementById("calls") &&
          (!intro || intro.hidden || !intro.getClientRects().length) &&
          !doc.querySelector("dialog[open]")
        )
          doc.getElementById("calls").click();
        await wait(350);
      }
      const errors = [];
      for (const [group, discover] of [
        ["skills", discoverSkills],
        ["roads", discoverRoads],
        ["locations", discoverPlaces],
      ]) {
        if (ticket !== serial) return;
        try {
          const rows = await discover(frame);
          if (!rows?.length) throw Error();
          discovered.push(...rows);
        } catch {
          errors.push(group);
        }
      }
      if (ticket !== serial) return;
      loaded = !errors.length;
      if (errors.length) warning = "Reload to retry " + errors.join(", ") + ".";
      const direct = new Set(discovered.filter((e) => !e.activate && e.hash).map((e) => e.hash));
      entries = [...common.filter((e) => !direct.has(e.hash)), ...discovered, ...residences];
    } catch {
      if (ticket === serial) warning = "Game menus unavailable. Use Reload list to retry.";
    } finally {
      frame.remove();
      if (ticket === serial) {
        probe = null;
        loading = false;
        fill();
      }
    }
  }
  async function launch(index) {
    const s = selection[index];
    if (!s) return;
    if (active < 0) savedScroll = results.scrollTop;
    stop();
    const ticket = serial;
    active = index;
    finder.hidden = true;
    viewer.hidden = false;
    back.hidden = false;
    title.textContent = s.title;
    forward.hidden = active >= selection.length - 1;
    const notify = (text) => {
      if (ticket === serial) {
        message.textContent = text || "";
        message.hidden = !text;
      }
    };
    notify("Opening " + s.title + "…");
    if (s.exercise) {
      if (document.getElementById("dev-stage")) {
        notify("Return to free flight before starting another exercise.");
        return;
      }
      modal.close();
      try {
        await globalThis.streetShiftDev.play(s.exercise, openList);
      } catch {
        modal.showModal();
        notify("Flight exercise unavailable. Return to List and choose a different view.");
      }
      return;
    }
    let url = s.url || publicGame;
    if (s.replay) {
      const q = new URLSearchParams({ scene: s.replay });
      if (s.homeId) q.set("home", s.homeId);
      url = folder + "watch.html?" + q;
    } else if (s.hash) {
      const hash = s.hash.replace(/^#/, "");
      if (!/^[a-zA-Z0-9_-]+$/.test(hash)) {
        notify("This selection is unavailable in this build.");
        return;
      }
      url += "#" + hash;
    }
    const frame = makeFrame(url, s.title);
    frame.onload = async () => {
      if (ticket !== serial) return;
      try {
        if (!s.url && !s.replay) {
          disposeResponders = connectResponders(frame.contentDocument);
          disposeMeds = connectMedications(frame.contentDocument);
          disposeBooks = connectProtocols(frame.contentDocument);
        }
        if (s.activate) await s.activate(frame, notify);
        if (ticket !== serial) return;
        if (message.textContent.startsWith("Opening ")) notify("");
        frame.focus({ preventScroll: true });
      } catch {
        notify("This selection changed or could not start. Return to List and reload the game menus.");
      }
    };
    stage.append(frame);
  }
  window.addEventListener("pagehide", stop, { once: true });
}
