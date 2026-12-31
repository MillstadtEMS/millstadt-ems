// Exercise the deployed website boundary without depending on private game source.
import assert from "node:assert/strict";
import { createHash, generateKeyPairSync, sign, verify, webcrypto } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { packagedRescueReady } from "./street-shift-rescue.mjs";
import test from "node:test";
import { runInNewContext } from "node:vm";
import ts from "typescript";

const origin = "https://arcade.invalid";
const route = "/games/street-shift/";
const game = route + "index.html";
const rescue = "/games/district39-rescue/index.html";
const read = path => readFileSync(new URL("../" + path, import.meta.url));
const asset = name => read("public" + route + name);

test("the Rescue verifier reads only three fixed public files so Next can trace them individually", () => {
  const verifier = read("scripts/street-shift-rescue.mjs").toString();
  const files = Array.from(verifier.matchAll(/join\(root, "public\/games\/street-shift([^"]*)"\)/g), match => match[1]);
  assert.deepEqual(files.sort(), ["/index.html", "/rescue-shift.html", "/street-shift-sw.js"]);
});

function mount(hash, anchor = '[data-action="calls"]', packagedRescue = false) {
  const frame = new EventTarget();
  const window = new EventTarget();
  const container = origin + "/games/street-shift?from=arcade";
  window.location = new URL(container + hash);
  let back = 0;
  window.history = {
    state: {},
    replaceState(_, __, href) { window.location = new URL(href, window.location); },
    back() { back++; },
  };
  const editors = new Map();
  class Control extends EventTarget {
    setAttribute() {}
    append() {}
    remove() { editors.delete(this.id); }
  }
  const add = child => {
    assert(!editors.has(child.id), "duplicate bridge " + child.id);
    editors.set(child.id, child);
  };
  const sheet = { querySelector: selector => {
    if (selector === anchor) return { after: add };
    return editors.get(selector.slice(1)) ?? null;
  } };
  frame.contentDocument = {
    createElement: () => new Control(),
    getElementById: id => id === "sheet" ? sheet : editors.get(id),
    head: { append: add },
    documentElement: { style: { setProperty() {} } },
  };
  const location = { pathname: game, hash: "", replace(href) {
    const url = new URL(href, origin);
    assert.equal(url.origin, origin);
    this.pathname = url.pathname;
    this.hash = url.hash;
  } };
  frame.contentWindow = { location };
  frame.focus = () => {};
  let cleanup, refresh;
  const globals = {
    module: { exports: {} },
    packagedRescue,
    window,
    require(name) {
      if (name === "react") return {
        useEffect(fn) { cleanup = fn(); },
        useRef() { return { current: frame }; },
      };
      assert.equal(name, "react/jsx-runtime");
      return { jsx(tag, props) { if (tag === "iframe") frame.allow = props.allow; } };
    },
    MutationObserver: class {
      constructor(callback) { refresh = callback; }
      observe(node) { assert.equal(node, sheet); }
      disconnect() { refresh = null; }
    },
  };
  const code = ts.transpileModule(read("app/games/street-shift/GameFrame.tsx").toString(), {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX,
    },
  }).outputText;
  runInNewContext("const exports = module.exports;\n" + code + "\nexports.default({ packagedRescue });", globals);
  const load = () => frame.dispatchEvent(new Event("load"));
  function navigate(value) {
    window.location.hash = value;
    window.dispatchEvent(new Event("hashchange"));
  }
  function message(data, source = frame.contentWindow, sender = origin) {
    window.dispatchEvent(Object.assign(new Event("message"), { data, source, origin: sender }));
  }
  return { window, frame, location, load, navigate, message, cleanup, editors,
    refresh: () => refresh?.(), back: () => back };
}

test("the active game can request a microphone only within the site origin", () => {
  const ui = mount("#calls");
  assert.deepEqual(ui.frame.allow.split("; ").filter(a => a.startsWith("microphone")), ["microphone 'self'"]);
  ui.cleanup();
});

test("photo survey links reach the requested homes and medical center on launch and in a running game", () => {
  const places = ["wheat-ridge", "regency-place", "millstadt-medical-center"];
  for (const place of places) {
    const target = "#visit-" + place;
    const ui = mount(target);
    assert.equal(ui.location.hash, target);
    ui.navigate("#lakes");
    assert.equal(ui.location.hash, "#lakes");
    ui.navigate(target);
    assert.equal(ui.location.hash, target);
    ui.load();
    assert.equal(ui.location.hash, target);
    for (const suffix of ["/extra", "?debug=1", "%2fother"]) {
      ui.navigate(target + suffix);
      assert.equal(ui.location.hash, "");
    }
  }
});

test("the two garage menus and three muscle cars work on first load and in-app navigation", () => {
  for (const target of ["#everyday-cars", "#muscle-cars", "#eleanor", "#roadrunner-426", "#roadrunner-440"]) {
    const ui = mount(target);
    assert.equal(ui.location.hash, target);
    ui.navigate("#calls");
    ui.navigate(target);
    assert.equal(ui.location.hash, target);
    for (const suffix of ["/other", "?car=2", "-extra", "%2f"]) {
      ui.navigate(target + suffix);
      assert.equal(ui.location.hash, "");
    }
  }
  for (const bad of ["#roadrunner-427", "#roadrunner", "#drive-110001"]) {
    assert.equal(mount(bad).location.hash, "");
  }
});

test("Tesla ride, patient transport and both ambulance drives keep their exact destinations", () => {
  for (const target of ["#tesla-ambulance", "#tesla-patient", "#tesla-plaid", "#tesla-ride",
    "#tesla-menu", "#tesla-transport", "#tesla-approach", "#drive-teslamedic", "#drive-teslamd"]) {
    const ui = mount(target);
    assert.equal(ui.location.hash, target);
    ui.load();
    assert.equal(ui.location.hash, target);
    ui.navigate("#calls");
    assert.equal(ui.location.hash, "#calls");
    ui.navigate(target);
    assert.equal(ui.location.hash, target);
    for (const suffix of ["/other", "?auto=1", "-extra", "%23calls"]) {
      ui.navigate(target + suffix);
      assert.equal(ui.location.hash, "");
    }
    ui.cleanup();
  }
  for (const invalid of ["#tesla", "#tesla-truck", "#drive-tesla", "#drive-teslaMD"]) {
    assert.equal(mount(invalid).location.hash, "");
  }
});

test("the twelve ride and delivery shortcuts open only known stops", () => {
  const ui = mount("#lakes");
  for (const id of ["ride", "xl", "cybercab", "cybertaxi", "eats", "dash", "furniture",
    "tools", "parcel", "grocery", "flowers", "bakery"]) {
    const hash = "#service-" + id;
    assert.equal(mount(hash).location.hash, hash);
    ui.navigate(hash);
    assert.equal(ui.location.hash, hash);
    ui.navigate(hash + "/other");
    assert.equal(ui.location.hash, "");
  }
  for (const bad of ["#service-", "#service-ride?passenger=1", "#service-unknown", "#service-__proto__"]) {
    assert.equal(mount(bad).location.hash, "");
  }
});

test("winter service, recycling and pickup selectors have bounded starts", () => {
  for (const target of ["#plow-yard", "#snowplow", "#plow-roads", "#plow-lots", "#recycling-day", "#custom-trucks"]) {
    const ui = mount(target);
    assert.equal(ui.location.hash, target);
    for (const suffix of ["/other", "?route=1", "-extra", "%2f"]) {
      ui.navigate(target + suffix);
      assert.equal(ui.location.hash, "");
    }
    ui.navigate(target);
    assert.equal(ui.location.hash, target);
  }
  for (const bad of ["#snowplows", "#plow", "#plow-road", "#plow-lot", "#plow-__proto__"]) {
    assert.equal(mount(bad).location.hash, "");
  }
});

test("Marty’s Cobra accepts both game starts and rejects altered links", () => {
  for (const start of ["#martys-cobra", "#cobra"]) {
    const ui = mount(start);
    assert.equal(ui.location.hash, start);
    for (const suffix of ["/drive", "?paid=1", "-extra", "%23calls"]) {
      ui.navigate(start + suffix);
      assert.equal(ui.location.hash, "");
      ui.navigate(start);
      assert.equal(ui.location.hash, start);
    }
  }
});

test("Air Methods starts from the same exact link as the standalone game", () => {
  const ui = mount("#air-methods");
  assert.equal(ui.location.hash, "#air-methods");
  for (const hash of ["#air", "#arch", "#tiller", "#air-methods/crew", "#air-methods%23calls", "#air-methods?skip=1"]) {
    ui.navigate(hash);
    assert.equal(ui.location.hash, "");
    ui.navigate("#air-methods");
    assert.equal(ui.location.hash, "#air-methods");
  }
});

test("deep links accept the live destinations and reject dead, malformed or unrelated entries", () => {
  const ui = mount("#lakes");
  assert.equal(ui.location.hash, "#lakes");
  const exercises = "welfare witness doorCheck alarmCheck waterLeak garageImpact plantFire blockFire houseFire minibike crewCheck crash cat fire trapped roof mayday extrication barrier rollover plane water speed bank ground air bag load ankle laceration".split(" ");
  const starts = ["lake-audrey-boat", "polk-lawns", "trash-day", "village-crew", "township-crew",
    "weather-clear-summer", "patrol-police", "patrol-mpd", "patrol-mpd-blue", "patrol-mpd-silver",
    ...exercises.map(id => "practice-" + id)];
  for (const start of starts) {
    ui.navigate("#" + start);
    assert.equal(ui.location.hash, "#" + start);
  }
  for (const bad of ["arch", "tiller", "patrol-", "practice-not-real", "practice-cat/other", "patrol-M3935",
    "patrol-mpd-pink", "drive-M3936", "practice-__proto__", "https://other.invalid/"]) {
    ui.navigate("#" + bad);
    assert.equal(ui.location.hash, "");
  }
  for (const hazard of ["#weather-earthquake", "#weather-tornado"]) {
    ui.navigate(hazard);
    assert.equal(ui.location.hash, hazard);
    assert.equal(ui.window.location.hash, "");
    ui.load();
    assert.equal(ui.location.hash, hazard);
    ui.location.hash = "";
    ui.load();
    assert.equal(ui.location.hash, "");
  }
  ui.cleanup();
  ui.navigate("#calls");
  assert.equal(ui.location.hash, "");
});

test("Skills links work directly and on return from Rescue, with no extra parameters", () => {
  const ui = mount("#skills");
  ui.load();
  assert.equal(ui.location.hash, "#skills");
  ui.navigate("#rescue-shift");
  ui.navigate("#skills");
  assert.equal(ui.location.pathname, game);
  assert.equal(ui.location.hash, "#skills");
  for (const suffix of ["/other", "?debug", "%2F", "-extra"]) {
    ui.navigate("#skills" + suffix);
    assert.equal(ui.location.hash, "");
  }
  ui.cleanup();
});

test("the signed Rescue page handles direct launch, exit and a return to the calling menu", () => {
  const packaged = route + "rescue-shift.html";
  const direct = mount("#rescue-shift", undefined, true);
  assert.equal(direct.location.pathname, packaged);
  direct.message({ type: "district39-rescue-exit" }, {}, origin);
  direct.message({ type: "district39-rescue-exit" }, undefined, "https://other.invalid");
  assert.equal(direct.location.pathname, packaged);
  direct.message({ type: "district39-rescue-exit" });
  assert.equal(direct.location.pathname, game);
  assert.equal(direct.location.hash, "#calls");
  direct.cleanup();
  const ui = mount("#calls", '[data-action="call-list"]', true);
  ui.editors.get("district39-rescue-launch").dispatchEvent(new Event("click"));
  ui.navigate(ui.window.location.hash);
  assert.equal(ui.location.pathname, packaged);
  ui.message({ type: "district39-rescue-exit" });
  assert.equal(ui.back(), 1);
  ui.cleanup();
});

test("only a cleared local game with a matching worker, index and Rescue page can switch routes", t => {
  const root = mkdtempSync(join(tmpdir(), "district39-rescue-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const gameDir = join(root, "public/games/street-shift");
  const devDir = join(root, "app/dev");
  for (const path of [gameDir, devDir]) mkdirSync(path, { recursive: true });
  const { publicKey, privateKey } = generateKeyPairSync("ed25519");
  writeFileSync(join(devDir, "signing-public.pem"), publicKey.export({ type: "spki", format: "pem" }));
  const hash = bytes => createHash("sha256").update(bytes).digest("hex");
  const index = "game", page = "rescue";
  const worker = 'const integrity=' + JSON.stringify({
    "index.html": digest(index), "rescue-shift.html": digest(page),
  }) + ';\n';
  function publish(fields = {}, signatureOverride) {
    const message = JSON.stringify({
      id: "11111111", source: "1".repeat(40), clearance: "a".repeat(40),
      workerHash: hash(worker), webHash: hash(index), ...fields,
    });
    const signature = signatureOverride ?? sign(null, Buffer.from(message), privateKey).toString("base64");
    writeFileSync(join(devDir, "current.json"), JSON.stringify({ message, signature }));
  }
  publish();
  writeFileSync(join(gameDir, "street-shift-sw.js"), worker);
  writeFileSync(join(gameDir, "index.html"), index);
  assert.equal(packagedRescueReady(root), false);
  writeFileSync(join(gameDir, "rescue-shift.html"), page);
  assert.equal(packagedRescueReady(root), true);
  for (const [file, data] of [["index.html", index], ["rescue-shift.html", page], ["street-shift-sw.js", worker]]) {
    writeFileSync(join(gameDir, file), data + " stale");
    assert.equal(packagedRescueReady(root), false, file);
    writeFileSync(join(gameDir, file), data);
  }
  for (const fields of [{ workerHash: undefined }, { clearance: "rehearsal" },
    { webHash: "d".repeat(64) }, { id: "33333333" }]) {
    publish(fields);
    assert.equal(packagedRescueReady(root), false);
  }
  publish({}, "0".repeat(88));
  assert.equal(packagedRescueReady(root), false);
});

test("both dispatch layouts and pause expose a single Rescue shift launch", () => {
  for (const [anchor, style] of [
    ['[data-rescue="practice-room"]', 'quick-call'],
    ['[data-rescue="random"]', 'accept-call'],
    ['[data-action="calls"]', 'shift-run'],
    ['[data-action="call-list"]', 'shift-run']
  ]) {
    const ui = mount("#calls", anchor);
    ui.load();
    ui.refresh();
    const button = ui.editors.get("district39-rescue-launch");
    assert.equal(button.className, style);
    if (style === 'quick-call') assert.match(button.textContent, /Rescue shift/i);
    button.dispatchEvent(new Event("click"));
    ui.navigate(ui.window.location.hash);
    assert.equal(ui.location.pathname, rescue);
    ui.cleanup();
  }
});

test("rebuilt menus mount one copy of each bridge, and Rescue exits preserve game history", () => {
  const ui = mount("#calls");
  const launch = "district39-rescue-launch";
  for (let i = 0; i < 3; i++) {
    ui.load();
    ui.editors.delete(launch);
    ui.refresh();
    ui.refresh();
    assert.deepEqual([...ui.editors.keys()].sort(),
      ["district39-medication-bridge", "district39-rescue-launch", "district39-responder-bridge"]);
  }
  ui.editors.get(launch).dispatchEvent(new Event("click"));
  ui.navigate(ui.window.location.hash);
  assert.equal(ui.location.pathname, rescue);
  assert(!ui.editors.has(launch));
  ui.message({ type: "district39-rescue-exit" }, {});
  assert.equal(ui.back(), 0);
  ui.message({ type: "district39-rescue-exit" });
  assert.equal(ui.back(), 1);
  ui.navigate("#calls");
  ui.load();
  assert.equal(ui.location.pathname, game);
  assert(ui.editors.has(launch));
  ui.cleanup();
  assert(!ui.editors.has(launch));
  const direct = mount("#rescue-shift");
  direct.message({ type: "district39-rescue-exit" });
  assert.equal(direct.location.pathname, game);
  assert.equal(direct.location.hash, "#calls");
  assert.equal(direct.back(), 0);
  direct.cleanup();
});

test("only a matching unit change from this game can replace the outer fragment", () => {
  const ui = mount("#drive-M3935");
  const event = { type: "district39-unit", previous: "#drive-M3935", hash: "#drive-M3926" };
  ui.message(event);
  ui.location.hash = event.hash;
  ui.message(event, {});
  ui.message(event, undefined, "https://other.invalid");
  assert.equal(ui.window.location.hash, event.previous);
  ui.message(event);
  assert.equal(ui.window.location.hash, event.hash);
  ui.load();
  assert.equal(ui.location.hash, event.hash);
  ui.cleanup();
});

function worker({ dispatchHeaders } = {}) {
  const scope = origin + route;
  const events = new Map(), storage = new Map(), requests = [];
  const caches = {
    async open(key) {
      if (!storage.has(key)) storage.set(key, new Map());
      return { put: (url, response) => storage.get(key).set(url, response.clone()) };
    },
    async keys() { return [...storage.keys()]; },
    async delete(key) { return storage.delete(key); },
    async match(url, options) { return storage.get(options.cacheName)?.get(url)?.clone(); },
  };
  let offline = false;
  const api = {
    self: {
      registration: { scope }, clients: { async claim() {} },
      addEventListener(name, handler) { events.set(name, handler); },
    },
    URL, Uint8Array, btoa, crypto: webcrypto, caches,
    async fetch(url, options) {
      assert(url.startsWith(scope));
      const file = url.slice(scope.length);
      if (options.cache === "only-if-cached") throw Error("No existing HTTP entry");
      requests.push(file);
      if (offline) throw Error("Offline");
      const bytes = asset(file);
      assert.equal(options.integrity, digest(bytes));
      return new Response(bytes, file === "dispatch-radio.js" ? { headers: dispatchHeaders } : undefined);
    },
  };
  const manifest = runInNewContext(asset("street-shift-sw.js").toString()
    + "\n({integrity, optional, version})", api);
  function trigger(name, request) {
    let result;
    const give = value => { result = value; };
    events.get(name)({ request, waitUntil: give, respondWith: give });
    return result;
  }
  return {
    ...manifest, storage, requests, trigger, scope, disconnect() { offline = true; },
    async pages() {
      let result, ready;
      events.get("message")({
        data: "offline-pages", ports: [{ postMessage(list) { result = [...list]; } }],
        waitUntil(task) { ready = task; },
      });
      await ready;
      return result;
    },
    get(name, cache = "default") {
      return trigger("fetch", { method: "GET", mode: name.endsWith(".html") ? "navigate" : "same-origin",
        headers: new Headers(), url: scope + name, cache });
    },
  };
}
const digest = bytes => "sha256-" + createHash("sha256").update(bytes).digest("base64");

test("the launcher reports only this version's pinned and cached practice pages", async () => {
  const sw = worker();
  await sw.trigger("install");
  assert.deepEqual(await sw.pages(), []);
  const turns = "Millstadt-Turn-Practice.html";
  sw.storage.set("street-shift-app-other", new Map([[sw.scope + turns, new Response(asset(turns))]]));
  assert.deepEqual(await sw.pages(), []);
  await sw.get(turns);
  await sw.get("rescue-shift.html");
  sw.disconnect();
  assert.deepEqual(await sw.pages(), [turns]);
});

test("the private flight viewer keeps its own signed release", () => {
  const { message, signature } = JSON.parse(read("app/dev/current.json"));
  assert(verify(null, Buffer.from(message), read("app/dev/signing-public.pem"), Buffer.from(signature, "base64")));
  assert.match(JSON.parse(message).webHash, /^[0-9a-f]{64}$/);
});

test("the published game and every offline pin match disk, with large packs off the startup path", () => {
  const sw = worker();
  // The public workflow signs this inventory and verifies its digest against the release ref.
  const receipt = JSON.parse(read("public/games/district-39-release.json"));
  assert.equal(receipt.root, route);
  assert.equal(receipt.integrityPins, Object.keys(sw.integrity).length);
  assert.equal(createHash("sha256").update(asset("street-shift-sw.js")).digest("hex"), receipt.workerSha256);
  const index = asset("index.html");
  assert.equal(createHash("sha256").update(index).digest("hex"), receipt.indexSha256);
  assert(index.length <= 12401902);
  for (const [file, pin] of Object.entries(sw.integrity)) assert.equal(pin, digest(asset(file)), file);
  for (const name of ["dispatch-radio.js", "osm-drives.json", "surfaces/surface-worker.js", "rescue-shift.html",
    "medication-movies.html", "medication-bridge.js", "responder-selector.js"]) assert(sw.optional.has(name), name);
  const pack = [...sw.optional].filter(file => file.endsWith("holiday-christmas.bin"));
  assert.equal(pack.length, 1);
});

test("after first play the optional files survive offline navigation and a seasonal reload", async () => {
  const sw = worker();
  await sw.trigger("install");
  await sw.trigger("activate");
  const pack = [...sw.optional].find(name => name.endsWith("holiday-christmas.bin"));
  const radio = Object.keys(sw.integrity).filter(name => name.startsWith("radio/"));
  // The test covers the signed baseline as well as updates with local voice.
  if (radio.length || asset("index.html").includes("radio/receiver-")) {
    assert.equal(radio.length, 4);
    for (const role of ["receiver", "capture", "language", "voices"]) {
      const file = radio.find(name => name.startsWith("radio/" + role + "-"));
      assert(file && sw.optional.has(file), role);
      const ext = role === "receiver" || role === "capture" ? ".js" : ".bin";
      const pin = createHash("sha256").update(asset(file)).digest("hex").slice(0, 16);
      assert.equal(file, "radio/" + role + "-" + pin + ext);
      assert(asset("index.html").includes(file));
    }
  }
  const files = [...radio, pack, "osm-drives.json", "surfaces/surface-worker.js", "medication-movies.html",
    "rescue-shift.html", "medication-bridge.js", "responder-selector.js"];
  assert(!files.some(name => sw.requests.includes(name)));
  for (const name of files) assert.equal((await sw.get(name)).status, 200);
  const total = sw.requests.length;
  await sw.get(pack, "reload");
  sw.disconnect();
  for (const name of files) assert.equal(digest(Buffer.from(await (await sw.get(name)).arrayBuffer())), sw.integrity[name]);
  assert.equal(sw.requests.length, total);
  assert.equal(sw.get("outside-the-game.json"), undefined);
});

test("a cache migration keeps used, matching files and discards stale optional bytes", async () => {
  const sw = worker();
  const name = "surfaces/surface-worker.js";
  sw.storage.set("street-shift-app-older", new Map([
    [sw.scope + name, new Response(asset(name))],
    [sw.scope + "osm-drives.json", new Response("old driveway geometry")],
  ]));
  sw.storage.set("another-app", new Map());
  await sw.trigger("install");
  sw.disconnect();
  await sw.trigger("activate");
  assert(sw.storage.has("another-app"));
  assert(!sw.storage.has("street-shift-app-older"));
  assert.equal((await sw.get(name)).status, 200);
  await assert.rejects(sw.get("osm-drives.json"), /Offline/);
});

test("the first offline dispatch is ready after installation and remains pinned on reload", async () => {
  const sw = worker();
  const bank = "dispatch-radio.js";
  await sw.trigger("install");
  sw.disconnect();
  await sw.trigger("activate");
  for (const mode of ["default", "reload"]) {
    const res = await sw.get(bank, mode);
    assert.equal(digest(Buffer.from(await res.arrayBuffer())), sw.integrity[bank]);
  }
  assert.equal(sw.requests.filter(file => file === bank).length, 1);
});

test("matching dispatch survives an upgrade without another download", async () => {
  const sw = worker();
  const bank = "dispatch-radio.js";
  sw.storage.set("street-shift-app-older", new Map([[sw.scope + bank, new Response(asset(bank))]]));
  await sw.trigger("install");
  sw.disconnect();
  await sw.trigger("activate");
  assert.equal(digest(Buffer.from(await (await sw.get(bank)).arrayBuffer())), sw.integrity[bank]);
  assert(!sw.storage.has("street-shift-app-older"));
  assert(!sw.requests.includes(bank));
});

test("private dispatch stays out of the cache without preventing offline driving", async () => {
  for (const policy of ["private", "no-store"]) {
    const sw = worker({ dispatchHeaders: { "Cache-Control": policy } });
    const bank = "dispatch-radio.js";
    await sw.trigger("install");
    assert.equal(sw.requests.filter(file => file === bank).length, 1);
    sw.disconnect();
    await sw.trigger("activate");
    assert.equal((await sw.get("index.html")).status, 200);
    await assert.rejects(sw.get(bank), /Offline/);
  }
});
