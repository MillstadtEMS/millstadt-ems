import test from "node:test";
import assert from "node:assert/strict";
import { createRescueWorld } from "../../public/games/district39-rescue/rescue-world.mjs";
import { getRescueAnchors, TIN_MAN, WEST_LZ } from "../../public/games/district39-rescue/rescue-map.mjs";
import { getPracticeHomes, HOME_BUILD } from "../../public/games/district39-rescue/rescue-homes.mjs";

const fire = { id: "3910:P1", service: "fire" };
const medic = { id: "M3935:P2", service: "ems" };
const cop = { id: "Patrol:P1", service: "police" };
function apply(g, id, actor) {
  const result = g.act(id, actor);
  assert(result.ok, id + " · " + result.error);
  return result.state;
}
function house(opts = {}, config = {}) {
  const g = createRescueWorld(config);
  g.start("house", opts);
  apply(g, "respond");
  return g;
}
function clearHouse(g) {
  for (const r of g.snapshot().fire.rooms) if (!r.checked) apply(g, "check:" + r.id, fire);
  for (const p of g.snapshot().people) {
    if (p.status === "located") apply(g, "escort:" + p.id, fire);
    if (g.snapshot().people.find((q) => q.id === p.id).status === "escorted")
      apply(g, "guide:" + p.id, cop);
  }
  for (const r of g.snapshot().fire.rooms) if (r.burning) apply(g, "contain:" + r.id, fire);
}
const actionIds = (g, role) => g.actions(role).map((a) => a.id);
test("full classified game catalog addresses every home once per seeded cycle", () => {
  const homes = getPracticeHomes();
  assert.equal(HOME_BUILD, "593e617c");
  assert.equal(homes.length, 5812);
  assert.equal(new Set(homes.map((h) => h.id)).size, homes.length);
  const g = createRescueWorld();
  assert.equal(g.homeCount, homes.length);
  const available = new Set(homes.map((h) => h.id));
  let last;
  for (let i = 0; i < homes.length; i++) {
    const loc = g.start("house").location;
    assert(available.delete(loc.id));
    assert(/^(Residence near (?!\d+ )|District residence)/.test(loc.label));
    assert([loc.x, loc.z, loc.entry.x, loc.entry.z].every(Number.isFinite));
    last = loc.id;
    g.standDown();
  }
  assert.equal(available.size, 0);
  assert.notEqual(g.start("house").location.id, last);
});
test("runtime map adapter respects classification, remote homes, entry points, landmarks and zones", () => {
  const places = [
    {
      id: 1,
      index: 31,
      kind: "home",
      x: 0,
      z: 0,
      ring: [
        [-3, -3],
        [3, -3],
        [3, 3],
        [-3, 3],
      ],
    },
    { id: 2, kind: "home", x: 10000, z: -20000, door: [9999, -20001] },
    { id: 3, kind: "bank", x: 0, z: 0 },
    { id: 4, kind: "garage", x: 0, z: 0 },
  ];
  const map = getRescueAnchors({
    places,
    landmarks: [{ kind: "tower", name: "Tin Man water tower", x: 53, z: 21 }],
    roads: [
      {
        name: "Practice Drive",
        points: [
          [-10, 20],
          [10, 20],
        ],
      },
    ],
    landingZones: [{ id: "pad", name: "Park", x: 82, z: 6 }],
  });
  assert.equal(map.homes.length, 2);
  assert.equal(map.homes[0].id, "home-31");
  assert.equal(map.homes[0].entry.z, 4);
  assert.equal(map.homes[1].entry.x, 9999);
  assert.equal(map.tower.x, 53);
  assert.equal(map.landingZones[0].label, "Park");
  assert.equal(createRescueWorld(map).start("house", { homeId: "home-2" }).location.z, -20000);
  assert.throws(() => getRescueAnchors({ buildings: places }), /classified/);
  assert.throws(() => getRescueAnchors({ places: [places[0], places[0]] }), /Repeated/);
  assert.throws(() => createRescueWorld({ homes: [] }).start("house"), /No classified/);
});
test("same seed and game time produce identical dispatch, incident, weathered fire and rescue state", () => {
  const a = house({ occupants: 4 }, { seed: 1204 }),
    b = house({ occupants: 4 }, { seed: 1204 });
  for (let i = 0; i < 60 * 91; i++) a.tick(1 / 60);
  b.tick(91);
  assert.deepEqual(a.snapshot(), b.snapshot());
  const adulterated = a.snapshot();
  adulterated.people[0].status = "other";
  adulterated.fire.rooms[0].burning = false;
  assert.deepEqual(a.snapshot(), b.snapshot());
  for (const time of [NaN, -1, Infinity]) assert.throws(() => a.tick(time));
});
test("delay varies from isolated room to fully involved with intermediates and visible spread", () => {
  const g = createRescueWorld({ seed: 404 }),
    stages = new Set(),
    origins = new Set(),
    rolls = new Set(),
    occupants = new Set();
  for (let i = 0; i < 100; i++) {
    const s = g.start("house");
    origins.add(s.fire.origin);
    stages.add(s.fire.stage);
    rolls.add(s.fire.reportDelay);
    occupants.add(s.people.length);
    g.standDown();
  }
  assert.equal(stages.size, 5);
  assert.equal(origins.size, 6);
  assert.equal(occupants.size, 5);
  assert(rolls.size > 60);
  const s = g.start("house", { reportDelay: 0 });
  assert.equal(s.fire.stage, 1);
  assert.equal(g.tick(s.fire.interval - 1).fire.stage, 1);
  assert.equal(g.tick(1).fire.stage, 2);
  g.standDown();
  assert.equal(g.start("house", { reportDelay: 480 }).fire.stage, 5);
});
test("residents require distinct search, window contact and escort actions, then all rooms clear", () => {
  const g = house({ occupants: 4, reportDelay: 480 });
  assert(!g.act("guide:person-0").ok);
  assert(!g.act("clear").ok);
  const person = g.snapshot().people[0];
  assert(!g.act("check:" + person.roomId, medic).ok);
  assert.equal(apply(g, "check:" + person.roomId, fire).people[0].status, "located");
  assert(!g.act("check:" + person.roomId, fire).ok);
  assert.equal(apply(g, "escort:person-0", fire).people[0].status, "escorted");
  assert.equal(apply(g, "guide:person-0", cop).people[0].status, "safe");
  assert(!g.act("guide:person-0", cop).ok);
  clearHouse(g);
  const s = apply(g, "clear", fire);
  assert(s.complete);
  assert.equal(s.fire.stage, 0);
  assert.equal(s.fire.progress, 1);
  assert(s.people.every((p) => p.status === "safe" && p.rescuedBy === cop.id));
  assert(!s.assisted);
  assert.deepEqual(g.tick(100), s);
});
test("no trapped residents, no ARCH call needed, contained fire stays out", () => {
  const g = house({ occupants: 0, reportDelay: 0 });
  const room = g.snapshot().fire.rooms.find((r) => r.burning);
  apply(g, "contain:" + room.id);
  assert.equal(g.tick(150).fire.stage, 0);
  assert(!g.act("request-arch").ok);
  assert(!g.act("clear").ok);
  clearHouse(g);
  assert(apply(g, "clear").complete);
});
test("late rescues finish safely via windows, officers, neighbors and backup firefighters", () => {
  const g = createRescueWorld({ seed: 18 }),
    methods = new Set();
  for (let i = 0; i < 24; i++) {
    g.start("house", { occupants: 4, reportDelay: 480 });
    apply(g, "respond");
    const result = g.tick(130);
    assert(result.assisted);
    for (const person of result.people) {
      assert.equal(person.status, "safe");
      assert(person.rescuedBy);
      methods.add(person.exit);
    }
    assert(!g.act("guide:person-1").ok);
    const done = g.tick(170);
    assert(done.complete);
  }
  assert.deepEqual([...methods].sort(), ["firefighter", "neighbor", "officer", "window"]);
});
test("Tin Man tower mission has multiple rescue heights, role checks and a backup ending", () => {
  const g = createRescueWorld(),
    levels = new Set();
  for (let i = 0; i < 12; i++) {
    const s = g.start("tower");
    assert.deepEqual(s.location, TIN_MAN);
    levels.add(s.tower.level);
    apply(g, "respond");
    assert(!g.act("tower-return", fire).ok);
    assert(!g.act("tower-contact", medic).ok);
    if (i % 2 === 0) {
      for (const id of ["tower-contact", "tower-team", "tower-reach", "tower-return"]) apply(g, id, fire);
      assert.equal(g.snapshot().people[0].exit, "player");
    } else assert.equal(g.tick(96).people[0].exit, "tower");
    assert.equal(g.snapshot().people[0].status, "safe");
    assert(apply(g, "clear").complete);
  }
  assert.equal(levels.size, 3);
});
test("ARCH needs a fire LZ and EMS care before handoff, even if the aircraft is already holding", () => {
  const g = createRescueWorld(),
    s = g.start("arch");
  assert.deepEqual(s.location, WEST_LZ);
  apply(g, "respond", medic);
  apply(g, "request-arch", medic);
  assert(!g.act("request-arch", fire).ok);
  assert(!g.act("lz:0", medic).ok);
  assert(!g.act("care:0", fire).ok);
  assert(!g.act("handoff", medic).ok);
  assert.equal(g.tick(40).arch.stage, "holding");
  assert.equal(g.snapshot().arch.position.height, 100);
  for (const id of ["lz:0", "lz:1", "lz:2"]) apply(g, id, fire);
  assert.equal(g.tick(3).arch.position.height, 50);
  assert.equal(g.tick(3).arch.stage, "landed");
  assert(!g.act("handoff", medic).ok);
  for (const id of ["care:0", "care:1", "care:2"]) apply(g, id, medic);
  assert(!g.act("handoff", fire).ok);
  assert.equal(apply(g, "handoff", medic).arch.stage, "departing");
  assert(!g.act("handoff", medic).ok);
  assert(!g.tick(9).complete);
  assert(g.tick(1).complete);
  assert.equal(g.snapshot().arch.position, null);
});
test("fire crew can set up the zone while EMS waits for rescued people, flight never closes a burning house", () => {
  const g = house({ occupants: 1, reportDelay: 480 });
  apply(g, "request-arch", fire);
  assert(!actionIds(g, "ems").includes("care:0"));
  for (const id of ["lz:0", "lz:1", "lz:2"]) apply(g, id, fire);
  const p = g.snapshot().people[0];
  apply(g, "check:" + p.roomId);
  apply(g, "escort:" + p.id);
  apply(g, "guide:" + p.id, cop);
  for (const id of ["care:0", "care:1", "care:2"]) apply(g, id, medic);
  assert(!g.act("handoff", medic).ok);
  g.tick(40);
  apply(g, "handoff", medic);
  assert(!g.tick(10).complete);
  clearHouse(g);
  assert(g.snapshot().complete);
  assert.equal(g.snapshot().fire.stage, 0);
});
test("host rejects unconfirmed world actions, invalid services and repeated incident replacement", () => {
  let ready = false;
  const g = createRescueWorld({
    allowAction: ({ actor, action, state }) =>
      ready && actor.id === fire.id && action.target.x === state.location.x,
  });
  g.start("tower");
  const before = g.snapshot();
  assert(!g.act("respond", fire).ok);
  assert.deepEqual(g.snapshot(), before);
  assert.throws(() => g.start("arch"), /current call/);
  ready = true;
  assert(!g.act("respond", medic).ok);
  assert(!g.act("respond", { id: "P1", service: "invalid" }).ok);
  assert(apply(g, "respond", fire).arrived);
  assert(g.standDown().people.every((p) => p.status === "safe"));
  assert.throws(() => g.start("invalid"));
  assert.throws(() => g.start("house", { reportDelay: 555 }));
});
test("random dispatch varies calls and repeated play can complete without any failures", () => {
  const g = createRescueWorld({ seed: 9 }),
    kinds = new Set();
  for (let i = 0; i < 100; i++) {
    kinds.add(g.start("random").kind);
    for (let j = 0; j < 50 && !g.snapshot().complete; j++) {
      const action = g.actions()[0];
      if (action) apply(g, action.id);
      else g.tick(4);
    }
    const s = g.snapshot();
    assert(s.complete);
    assert(!s.assisted);
    assert(s.people.every((p) => p.status === "safe"));
  }
  assert.equal(kinds.size, 3);
});
