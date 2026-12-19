// Authoritative game rules shared by couch, LAN and standalone practice.
// Durations, room states, targets and flight paths are fictional game values.
// The signed game owns geometry, proximity, collision, props and input.
import { TIN_MAN, WEST_LZ } from "./rescue-map.mjs";
import { getPracticeHomes, HOME_BUILD } from "./rescue-homes.mjs";

const PHASES = [
  "Fire out",
  "One room",
  "Two rooms",
  "Several rooms",
  "Most of the house",
  "Fully involved",
];
const ROOMS = ["Kitchen", "Living room", "Hall", "Bedroom", "Back room", "Study"];
const PLANS = [
  [1, 2, 4],
  [0, 2, 5],
  [0, 1, 3, 4, 5],
  [2, 4],
  [0, 2, 3],
  [1, 2],
];
const LOCATIONS = ["Lower walkway", "Mid-level platform", "Upper catwalk"];
const ASSISTS = ["window", "officer", "neighbor", "firefighter"];
const SERVICES = ["fire", "ems", "police", "solo"];
const BASE = { x: -3490, z: -2910 };
const clone = (obj) => JSON.parse(JSON.stringify(obj));
const between = (n, lo, hi) => Number.isFinite(n) && n >= lo && n <= hi;
const point = (p) => p && Number.isFinite(p.x) && Number.isFinite(p.z);
const anchor = (p, idx) => {
  if (!p || typeof p.id !== "string" || !p.id || !point(p)) throw Error("Invalid map anchor " + idx);
  return { ...p, label: String(p.label ?? p.name ?? p.id) };
};
const lerp = (a, b, t) => a + (b - a) * t;
function randomStream(seed) {
  let s = seed >>> 0;
  return (max) => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return Math.floor((((t ^ (t >>> 14)) >>> 0) * max) / 4294967296);
  };
}
function unique(list) {
  const ids = new Set();
  for (const item of list) {
    if (ids.has(item.id)) throw Error("Duplicate game anchor " + item.id);
    ids.add(item.id);
  }
  return list;
}
function airPosition(arch) {
  let t = 0,
    height = 0;
  switch (arch.stage) {
    case "inbound":
      t = 1 - arch.eta / arch.flightTime;
      height = 100;
      break;
    case "holding":
      t = 1;
      height = 100;
      break;
    case "landing":
      t = 1;
      height = (100 * arch.eta) / 6;
      break;
    case "landed":
      t = 1;
      break;
    case "departing":
      t = Math.min(1, arch.eta / 6);
      height = 100 * Math.min(1, (10 - arch.eta) / 4);
      break;
    default:
      return null;
  }
  return { x: lerp(BASE.x, arch.zone.x, t), z: lerp(BASE.z, arch.zone.z, t), height };
}
export function createRescueWorld(config = {}) {
  const { seed = 39, tower = TIN_MAN, landingZones = [WEST_LZ], allowAction = () => true } = config;
  if (!Number.isSafeInteger(seed) || typeof allowAction !== "function")
    throw Error("Expected an integer seed and an optional action validator");
  const homes = config.homes === undefined ? getPracticeHomes() : unique(config.homes.map(anchor));
  const zones = unique(landingZones.map(anchor));
  const towerSite = anchor(tower, "tower");
  if (!zones.length) throw Error("Choose at least one game landing zone");
  const rng = randomStream(seed),
    pick = (list) => list[rng(list.length)];
  const bag = [];
  let prior = null,
    serial = 0,
    clockMs = 0,
    revision = 0;
  let lastActivity = 0;
  let state = {
    kind: null,
    phase: "idle",
    elapsed: 0,
    title: "Awaiting a call",
    complete: false,
    people: [],
    fire: null,
    arch: null,
    events: [],
    revision,
  };
  const log = (message, who = null) => state.events.push({ at: state.elapsed, message, by: who });
  function nextHome() {
    if (!bag.length) {
      for (let i = 0; i < homes.length; i++) bag.push(i);
      for (let i = bag.length - 1; i > 0; i--) {
        const j = rng(i + 1);
        [bag[j], bag[i]] = [bag[i], bag[j]];
      }
      if (bag.length > 1 && bag.at(-1) === prior) [bag[0], bag[bag.length - 1]] = [bag.at(-1), bag[0]];
    }
    prior = bag.pop();
    return homes[prior];
  }
  function snapshot() {
    const result = clone(state);
    if (result.arch) result.arch.position = airPosition(result.arch);
    return result;
  }
  function makeFire(opts) {
    const reportDelay = opts.reportDelay ?? rng(481),
      interval = 76 + rng(21);
    const rooms = ROOMS.map((label, i) => ({
      id: "room-" + i,
      label,
      burning: false,
      checked: false,
      contained: false,
    }));
    let i = rng(rooms.length);
    const origin = rooms[i].label;
    const order = [i];
    while (order.length < rooms.length) {
      const adjacent = [...new Set(order.flatMap((n) => PLANS[n]).filter((n) => !order.includes(n)))];
      order.push(pick(adjacent));
    }
    const count = Math.min(rooms.length, 1 + Math.floor(reportDelay / interval));
    for (const idx of order.slice(0, count)) rooms[idx].burning = true;
    return {
      stage: 0,
      label: "",
      reportDelay,
      origin,
      rooms,
      order,
      interval,
      progress: 0,
      nextSpread: count * interval - reportDelay,
      contained: 0,
      initial: count,
    };
  }
  function refreshFire() {
    const f = state.fire;
    if (!f) return;
    const n = f.rooms.filter((r) => r.burning).length;
    f.stage = n === 6 ? 5 : Math.min(n, 4);
    f.label = PHASES[f.stage];
    f.progress = n === 0 ? 1 : f.contained / (f.contained + n);
    if (!n || !f.rooms.some((r) => !r.burning && !r.contained)) f.nextSpread = null;
  }
  function nextStage() {
    if (!state.arrived) return;
    const trapped = state.people.some((p) => p.status !== "safe");
    state.phase = trapped
      ? "rescue"
      : state.fire?.stage || state.fire?.rooms.some((r) => !r.checked)
        ? "fire"
        : state.arch.requested && state.arch.stage !== "complete"
          ? state.arch.stage === "landed"
            ? "handoff"
            : "flight"
          : "scene";
    if (
      state.arch.stage === "complete" &&
      (!state.fire || (state.fire.stage === 0 && state.fire.rooms.every((r) => r.checked))) &&
      !trapped
    )
      finish();
  }
  function finish() {
    if (state.complete) return;
    state.phase = "complete";
    state.complete = true;
    log(state.people.length ? "Everyone is safe. Call complete." : "All rooms clear. Call complete.");
  }
  function save(p, method, actor) {
    p.status = "safe";
    p.rescuedBy = actor;
    p.exit = method;
    const msg = {
      window: "climbed through a window to safety.",
      officer: "was met outside a window by an officer.",
      neighbor: "reached a neighbor waiting outside the window.",
      firefighter: "was brought outside by a backup firefighter.",
      tower: "came down safely with the backup tower crew.",
      player: "reached the assembly point with your crew.",
    }[method];
    log(p.label + " " + msg, actor);
  }
  function start(requested = "random", opts = {}) {
    if (state.kind && !state.complete)
      throw Error("Finish the current call or use standDown before the next dispatch");
    if (!["random", "house", "tower", "arch"].includes(requested)) throw Error("Unknown rescue call");
    if (
      opts.reportDelay !== undefined &&
      (!Number.isInteger(opts.reportDelay) || !between(opts.reportDelay, 0, 480))
    )
      throw Error("Invalid reporting delay");
    if (
      opts.occupants !== undefined &&
      (!Number.isInteger(opts.occupants) || !between(opts.occupants, 0, 4))
    )
      throw Error("Invalid occupant count");
    if (opts.zoneId != null && !zones.some((z) => z.id === opts.zoneId))
      throw Error("Unknown landing zone");
    const override = opts.homeId == null ? null : homes.find((h) => h.id === opts.homeId);
    if (opts.homeId != null && !override) throw Error("Unknown home");
    if (requested === "house" && !homes.length) throw Error("No classified homes in this map");
    const kind =
      requested === "random"
        ? pick(homes.length ? ["house", "house", "house", "tower", "arch"] : ["tower", "arch"])
        : requested;
    const zone = opts.zoneId == null ? pick(zones) : zones.find((z) => z.id === opts.zoneId);
    const location = kind === "house" ? (override ?? nextHome()) : kind === "tower" ? towerSite : zone;
    const fire = kind === "house" ? makeFire(opts) : null;
    const towerState =
      kind === "tower"
        ? {
            level: pick(LOCATIONS),
            stage: "waiting",
            scenario: pick([
              "Stalled inspection crew",
              "A worker needs help getting down",
              "A visitor is stranded on a walkway",
            ]),
          }
        : null;
    const occupants = kind === "house" ? (opts.occupants ?? pick([0, 1, 1, 1, 2, 2, 3, 4])) : 1;
    const available = fire?.rooms.slice() ?? [];
    const people = Array.from({ length: occupants }, (_, i) => {
      const room = fire ? available.splice(rng(available.length), 1)[0] : null;
      return {
        id: "person-" + i,
        label: kind === "house" ? "Resident " + (i + 1) : kind === "tower" ? "Visitor" : "Patient",
        status: kind === "arch" ? "safe" : "trapped",
        room: room?.label ?? towerState?.level ?? "Transfer point",
        roomId: room?.id ?? null,
        rescuedBy: null,
        exit: null,
        assistAt: kind === "arch" ? null : kind === "tower" ? 95 : 55 + rng(46) + i * 6,
        fallback: kind === "tower" ? "tower" : pick(ASSISTS),
      };
    });
    const arch = {
      requested: false,
      stage: "available",
      zone: clone(zone),
      flightTime: 15 + rng(16),
      eta: 0,
      lzStep: 0,
      careStep: 0,
    };
    clockMs = 0;
    lastActivity = 0;
    state = {
      id: "d39-" + seed + "-" + ++serial,
      kind,
      location: clone(location),
      title:
        kind === "tower"
          ? "Water tower rescue"
          : kind === "house"
            ? "Residential fire"
            : "ARCH air medical transfer",
      phase: "dispatch",
      elapsed: 0,
      arrived: false,
      people,
      fire,
      arch,
      tower: towerState,
      events: [],
      complete: false,
      revision: ++revision,
      source: config.homes === undefined ? "practice-" + HOME_BUILD : "game",
      assisted: false,
    };
    refreshFire();
    if (fire)
      log(
        "Dispatch · " +
          location.label +
          " · " +
          fire.label +
          ". Reported " +
          fire.reportDelay +
          " game seconds after the start.",
      );
    else if (towerState) log(towerState.scenario + " at " + location.label + ".");
    else log("A ground crew is requesting an ARCH transfer at " + location.label + ".");
    return snapshot();
  }
  function fallback(p) {
    state.assisted = true;
    const actor = {
      window: "Resident",
      neighbor: "Neighbor",
      officer: "Officer",
      firefighter: "Backup firefighter",
      tower: "Backup tower crew",
    }[p.fallback];
    save(p, p.fallback, actor);
    if (state.tower) state.tower.stage = "clear";
  }
  function standDown() {
    if (!state.kind || state.complete) return snapshot();
    state.assisted = true;
    for (const p of state.people) if (p.status !== "safe") fallback(p);
    if (state.fire) {
      for (const r of state.fire.rooms) {
        r.burning = false;
        r.contained = true;
        r.checked = true;
      }
      state.fire.contained = state.fire.rooms.length;
      refreshFire();
      log("Backup firefighters finished the call.");
    }
    if (state.arch.requested || state.kind === "arch") {
      if (state.arch.stage !== "complete") {
        state.arch.eta = 0;
        state.arch.stage = "complete";
        state.arch.careStep = 4;
        log("The relief team completed the transfer.");
      }
    }
    finish();
    state.revision = ++revision;
    return snapshot();
  }
  function beginLanding() {
    const a = state.arch;
    if (a.lzStep === 3 && a.stage === "holding") {
      a.stage = "landing";
      a.eta = 6;
      log("The flight crew accepted the game landing zone.");
    }
  }
  function advanceAir() {
    const a = state.arch;
    if (a.eta <= 0) return;
    a.eta--;
    if (a.eta) return;
    if (a.stage === "inbound") {
      a.stage = "holding";
      if (a.lzStep < 3) log("ARCH is waiting for the fire crew's landing zone.");
      beginLanding();
    } else if (a.stage === "landing") {
      a.stage = "landed";
      log("ARCH has landed. The flight crew is ready for handoff.");
    } else if (a.stage === "departing") {
      a.stage = "complete";
      log("ARCH has departed with the patient.");
    }
  }
  function step() {
    state.elapsed++;
    const f = state.fire;
    if (f?.nextSpread != null && state.elapsed >= f.nextSpread) {
      const next = f.order.map((i) => f.rooms[i]).find((r) => !r.burning && !r.contained);
      if (next) {
        next.burning = true;
        f.nextSpread += f.interval;
        refreshFire();
        log("Fire update · " + f.label + ".");
      }
    }
    for (const p of state.people) if (p.status !== "safe" && state.elapsed >= p.assistAt) fallback(p);
    advanceAir();
    nextStage();
    if (state.elapsed - lastActivity >= 300 && state.arrived && !state.complete) standDown();
    state.revision = ++revision;
  }
  function tick(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) throw Error("Use a nonnegative game time delta");
    if (state.kind && !state.complete) {
      clockMs += Math.min(seconds, 300) * 1000;
      while (clockMs >= 1000 - 1e-7 && !state.complete) {
        clockMs -= 1000;
        step();
      }
    }
    return snapshot();
  }
  function actions(service = "solo") {
    if (!state.kind || state.complete || !SERVICES.includes(service)) return [];
    const out = [],
      loc = state.location,
      zone = state.arch.zone;
    const target = (label, extra = {}) => ({
      x: loc.entry?.x ?? loc.x,
      z: loc.entry?.z ?? loc.z,
      label,
      ...extra,
    });
    function add(id, label, role = "any", where = target(loc.label)) {
      if (service === "solo" || role === "any" || role === service)
        out.push({ id, label, service: role, target: where });
    }
    if (!state.arrived) {
      add("respond", "Arrive at " + loc.label);
      return out;
    }
    const f = state.fire,
      a = state.arch,
      clear = state.people.every((p) => p.status === "safe");
    if (state.kind === "arch" && !a.requested) add("request-arch", "Request ARCH");
    if (f) {
      for (const p of state.people) {
        if (p.status === "located")
          add(
            "escort:" + p.id,
            "Reach " + p.label + " at the window",
            "fire",
            target(p.room, { roomId: p.roomId }),
          );
        if (p.status === "escorted")
          add(
            "guide:" + p.id,
            "Guide " + p.label + " to the assembly point",
            "any",
            target("Assembly point"),
          );
      }
      for (const r of f.rooms)
        if (!r.checked)
          add("check:" + r.id, "Search · " + r.label, "fire", target(r.label, { roomId: r.id }));
      for (const r of f.rooms)
        if (r.burning)
          add("contain:" + r.id, "Control flames · " + r.label, "fire", target(r.label, { roomId: r.id }));
    }
    if (state.tower && !clear) {
      const step = {
        waiting: ["tower-contact", "Make contact"],
        contact: ["tower-team", "Bring up the rescue team"],
        team: ["tower-reach", "Reach the stranded visitor"],
        escorting: ["tower-return", "Escort the visitor to the base"],
      }[state.tower.stage];
      if (step)
        add(
          step[0],
          step[1],
          "fire",
          target(state.tower.stage === "escorting" ? "Tower base" : state.tower.level),
        );
    }
    if (a.requested && a.stage !== "complete") {
      if (a.lzStep < 3)
        add(
          "lz:" + a.lzStep,
          ["Choose " + zone.label, "Set up the game landing zone", "Send the zone status to ARCH"][
            a.lzStep
          ],
          "fire",
          zone,
        );
      if (clear && a.careStep < 3)
        add(
          "care:" + a.careStep,
          [
            "Meet the patient",
            "Complete the in-game care check",
            "Bring the patient to the transfer point",
          ][a.careStep],
          "ems",
          a.careStep === 2 ? zone : target("Patient"),
        );
      if (a.stage === "landed" && a.careStep === 3)
        add("handoff", "Hand off to the ARCH flight crew", "ems", zone);
    }
    const searchable = !f || f.rooms.every((r) => r.checked);
    if (state.kind !== "arch" && !a.requested && clear && !f?.stage && searchable)
      add("clear", "Report everyone safe");
    if (state.kind !== "arch" && !a.requested && state.people.length) add("request-arch", "Request ARCH");
    return clone(out);
  }
  function act(id, actor = { id: "P1", service: "solo" }) {
    const fail = (error) => ({ ok: false, error, state: snapshot() });
    if (!actor?.id || typeof actor.id !== "string" || !SERVICES.includes(actor.service))
      return fail("Invalid crew member");
    const action = actions(actor.service).find((a) => a.id === id);
    if (!action) return fail("Action unavailable for that crew member or call phase");
    if (allowAction({ actor: clone(actor), action: clone(action), state: snapshot() }) !== true)
      return fail("Move to the current scene objective");
    const who = actor.id;
    const [verb, key] = id.split(":");
    const p = state.people.find((person) => person.id === key);
    const r = state.fire?.rooms.find((room) => room.id === key),
      a = state.arch;
    lastActivity = state.elapsed;
    log(action.label, who);
    switch (verb) {
      case "respond":
        state.arrived = true;
        break;
      case "check": {
        r.checked = true;
        const occupant = state.people.find((p) => p.roomId === r.id && p.status === "trapped");
        if (occupant) {
          occupant.status = "located";
          log(occupant.label + " found in the " + r.label.toLowerCase() + ".", who);
        } else log(r.label + " clear of residents.", who);
        break;
      }
      case "escort":
        p.status = "escorted";
        break;
      case "guide":
        save(p, "player", who);
        break;
      case "contain":
        r.burning = false;
        r.contained = true;
        state.fire.contained++;
        refreshFire();
        break;
      case "tower-contact":
        state.tower.stage = "contact";
        state.people[0].status = "located";
        break;
      case "tower-team":
        state.tower.stage = "team";
        break;
      case "tower-reach":
        state.tower.stage = "escorting";
        state.people[0].status = "escorted";
        break;
      case "tower-return":
        state.tower.stage = "clear";
        save(state.people[0], "player", who);
        break;
      case "request-arch":
        a.requested = true;
        a.stage = "inbound";
        a.eta = a.flightTime;
        log("ARCH is inbound to " + a.zone.label + ".");
        break;
      case "lz":
        a.lzStep++;
        beginLanding();
        break;
      case "care":
        a.careStep++;
        break;
      case "handoff":
        a.careStep = 4;
        a.stage = "departing";
        a.eta = 10;
        break;
      case "clear":
        finish();
        break;
      default:
        throw Error("Unknown game action");
    }
    if (!state.complete) nextStage();
    state.revision = ++revision;
    return { ok: true, state: snapshot() };
  }
  return Object.freeze({
    start,
    tick,
    act,
    actions,
    snapshot,
    standDown,
    get homeCount() {
      return homes.length;
    },
  });
}
