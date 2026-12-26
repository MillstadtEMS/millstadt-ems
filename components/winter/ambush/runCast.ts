import { alreadyThrew, registerSnowTarget } from "@/lib/seasonal/snowballHold";
import { isPageVisible, isTap, prefersReducedMotion, reachSamples, subscribePageVisibility, subscribeReducedMotion, touchReach } from "@/lib/motion";
import { isSnowballTimeout, snowballTimeoutEvent } from "@/lib/seasonal/snowballTimeout";
import { claimPeople, isPersonOut } from "@/lib/seasonal/cast";
import { gabbyDone } from "@/lib/seasonal/fireplaceScenes";
import { trackLaneOccupants, laneClaimed } from "@/lib/seasonal/driveLane";
import { visitorThrow, type Point } from "@/lib/seasonal/snowballFlight";
import { costume, isGuest, loadArt, officers, type Casting, type Crew, type Edge, type Guest, type Kind, type Person } from "./art";
import { after, between, halt, pick, play, toView, type Actor, type Env } from "./actor";
import { createPlacement, floorLine, footprint, liftFor, offLimits, roomFloor } from "./placement";
import { createEffects } from "./effects";
import { createActs } from "./acts";

const crew: Crew[] = ["kalista", "braeden", "dylan", "medical-director"];
const guests: Guest[] = ["audrey", "debbie", "mylie", "gabby"];
// Audrey and Debbie each make their debut early in a visit: until they've appeared once this
// session, their peeks are drawn far more often.
const debutKey = "millstadt:pop-guests:v1";
function debuted(): Set<string> {
  try { return new Set(JSON.parse(sessionStorage.getItem(debutKey) ?? "[]") as string[]); } catch { return new Set(); }
}
function markDebut(people: readonly Person[]) {
  const seen = debuted();
  let changed = false;
  for (const person of people) if (isGuest(person) && !seen.has(person)) { seen.add(person); changed = true; }
  if (changed) try { sessionStorage.setItem(debutKey, JSON.stringify([...seen])); } catch { /* Storage blocked: they just stay boosted. */ }
}
const trio: Person[] = ["caroler-little", "caroler-curly", "caroler-straight"];
// Who can do which act. Weights are per act (shared by everyone who can do it).
const castings: ReadonlyArray<{ kind: Kind; weight: number; casts: Person[][] }> = [
  { kind: "classic", weight: 1, casts: crew.map((person) => [person]) },
  { kind: "wave", weight: .85, casts: crew.map((person) => [person]) },
  { kind: "peek", weight: 1, casts: crew.map((person) => [person]) },
  // The guests get peeks of their own (each one ends in a throw), so they turn up a little more often
  // than each of the crew.
  { kind: "peek", weight: 1.35, casts: guests.map((person) => [person]) },
  { kind: "peek", weight: .65, casts: officers.map((person) => [person]) },
  { kind: "serenade", weight: 1, casts: [["braeden"]] },
  { kind: "backflip", weight: 1.15, casts: [["dylan"]] },
  { kind: "caroler", weight: .9, casts: [["caroler-curly"], ["caroler-straight"]] },
  { kind: "trio", weight: .8, casts: [trio] },
];

function guarded() {
  if (isSnowballTimeout() || prefersReducedMotion() || !isPageVisible() || document.activeElement?.matches('input:not([type="button"]):not([type="submit"]):not([type="range"][data-radar-time]),textarea,select,[contenteditable="true"]')) return true;
  return [...document.querySelectorAll('[data-ladder-stage],dialog[open],[aria-modal="true"],[aria-controls="site-navigation-panel"][aria-expanded="true"]')]
    .some(el => el.getClientRects().length && getComputedStyle(el).visibility !== "hidden");
}

type Preview = { kind: Kind | "duet" | null; edge: Edge | null; tough: number; person: Person | null };
function previewSettings(): Preview | null {
  try {
    const query = new URLSearchParams(window.location.search);
    if (query.get("preview") !== "ve") return null;
    const kind = query.get("pop-preview"), edge = query.get("pop-edge"), person = query.get("pop-person");
    return {
      kind: kind === "duet" || castings.some(c => c.kind === kind) ? kind as Kind | "duet" : null,
      edge: (["drift", "floor", "corner-left", "corner-right"] as const).find(e => e === edge) ?? null,
      tough: Math.min(3, Math.max(0, Math.round(Number(query.get("pop-tough")) || 0))),
      person: [...crew, ...guests, ...officers, ...trio].find(p => p === person) ?? null,
    };
  } catch { return null; }
}

export function runCast(env: Env) {
  const preview = previewSettings();
  const forced = preview?.kind ?? null;
  const actors = new Map<number, Actor>();
  const loading = new Set<Casting>();
  const gone = new Set<Person>();
  const tried = new Set<Person>();
  let disposed = false, loadingArt = false, stamp = 0, serial = 0;
  let lastPeople: Person[] = [], lastKind: Kind | null = null;
  let waiting = forced ? 900 : between(4000, 7000), clock: number | null = null;
  let wake: number | undefined, scrollCheck: number | undefined;
  let start = { clientX: 0, clientY: 0, pointerType: "mouse" };
  let duetTimer: number | undefined;
  const place = createPlacement(actors, preview?.edge ?? null);
  const effects = createEffects(env);
  const { element, anchor, inkAt, splash, ragdoll, stagePoint } = effects;
  const { perform, react, retreat } = createActs({ env, effects, remove, set });
  const gap = () => forced ? 2600 : between(5000, 9000);
  // Gabby joins once her chimney gag is done (or when a preview asks for her).
  const free = (person: Person) => !gone.has(person) && !isPersonOut(person) && (person !== "gabby" || gabbyDone() || preview?.person === "gabby");
  // The drive-by lane (lib/seasonal/driveLane): no act starts in a convoy's band while a pass is
  // announced or under way, and anyone already standing there ducks away before it reaches them
  // (asked from 1.7 s ahead, so a backflip already under way lands first).
  const lane = trackLaneOccupants({
    // (Someone snowed in takes longer to go: she sinks into her heap, then it settles away.)
    list: () => [...actors.values()].map(a => ({ id: a.id, rect: footprint(a.box, a.cut), exitMs: a.bury > 0 ? 940 : 560, leaving: a.phase === "retreat" || a.phase === "bail" })),
    leave: (id, urgent) => { const actor = actors.get(Number(id)); if (actor) makeWay(actor, urgent); },
    grace: 1700,
  });
  /** A drive-by has the road along the floor: only an act that can pop out of a snowdrift above it. */
  const roadTaken = () => { const floor = floorLine(document.documentElement.clientWidth, window.innerHeight); return laneClaimed({ top: floor - 40, bottom: floor }); };
  /** When each actor's current phase began (a move in the air is finished before making way). */
  const since = new WeakMap<Actor, number>();

  function commit() {
    if (disposed) return;
    env.render([...actors.values()].map(toView));
    aimSoon();
    lane.refresh();
  }
  // Crosshair: while a mouse is over the painted character of someone who can be hit, their
  // snow target catches the pointer (showing the cursor); everywhere else the page works as usual.
  let aimX = -1, aimY = -1, aimType = "", aimFrame = 0;
  function aimSoon() {
    if (!aimFrame && !disposed && actors.size && isPageVisible()) aimFrame = window.requestAnimationFrame(aim);
  }
  function aim() {
    aimFrame = 0;
    const mouse = (aimType === "mouse" || aimType === "pen") && !isSnowballTimeout();
    const over = mouse ? [...actors.values()].reverse().find(a => a.hittable && !a.incoming && inkAt(a, aimX, aimY)) : undefined;
    for (const actor of actors.values()) element(actor)?.querySelector("[data-snow-target]")?.toggleAttribute("data-aim", actor === over);
  }
  const hover = (event: PointerEvent) => { aimX = event.clientX; aimY = event.clientY; aimType = event.pointerType; if (actors.size) aimSoon(); };
  function set(actor: Actor, patch: Partial<Actor>) {
    if (patch.phase !== undefined && patch.phase !== actor.phase) since.set(actor, performance.now());
    Object.assign(actor, patch);
    if (actors.has(actor.id)) commit();
  }

  function pause() {
    window.clearTimeout(wake);
    if (clock !== null) waiting = Math.max(0, waiting - (performance.now() - clock));
    clock = null;
  }
  function schedule(ms?: number) {
    pause();
    if (ms !== undefined) waiting = ms;
    if (disposed || loadingArt || actors.size || guarded()) return;
    clock = performance.now();
    wake = window.setTimeout(() => { clock = null; void appear(); }, waiting);
  }
  function remove(actor: Actor, nextDelay = gap()) {
    if (!actors.has(actor.id)) return;
    halt(actor);
    actor.release();
    actors.delete(actor.id);
    if (actor.lead) actor.lead.companion = null;
    const companion = actor.companion;
    if (companion && actors.has(companion.id) && companion.phase !== "retreat") {
      companion.lead = null;
      play(companion, wait => retreat(companion, wait));
    }
    commit();
    if (!actors.size) { stamp++; schedule(nextDelay); }
  }
  function cancelPending() {
    window.clearTimeout(scrollCheck);
    window.clearTimeout(duetTimer);
    window.cancelAnimationFrame(aimFrame);
    aimFrame = 0;
    // A slow image decode must not keep an actor claimed on a different page.
    loading.forEach(c => c.release());
    loading.clear();
    effects.clear();
  }
  function clearAll(nextDelay: number) {
    cancelPending();
    for (const actor of actors.values()) { halt(actor); actor.release(); }
    actors.clear();
    commit();
    stamp++;
    schedule(nextDelay);
  }

  /** Choose an act and claim its people: never someone already out, never last time's face if avoidable. */
  function cast(allowed: readonly Kind[] | null, exclude: readonly Person[]): Casting | null {
    let pool: Array<{ kind: Kind; people: Person[]; weight: number }> = [];
    const seen = debuted();
    for (const c of castings) {
      if (allowed && !allowed.includes(c.kind)) continue;
      const casts = c.casts.filter(people => people.every(free));
      for (const people of casts) {
        const debut = people.some(person => isGuest(person) && !seen.has(person)) ? 6 : 1;
        pool.push({ kind: c.kind, people, weight: c.weight / casts.length * (c.kind === lastKind && !forced ? .35 : 1) * debut });
      }
    }
    const wanted = preview?.person ? pool.filter(o => o.people.includes(preview.person!)) : [];
    if (wanted.length) pool = wanted;
    let options = pool.filter(o => !o.people.some(person => exclude.includes(person)));
    if (!options.length) options = pool;
    // Rotate through eligible people before repeating. A blocked placement
    // must not keep the rest of the cast waiting on a narrow screen.
    if (!forced && !preview?.person && !allowed) {
      const fresh = options.filter(o => o.people.some(person => !tried.has(person)));
      if (fresh.length) options = fresh;
      else tried.clear();
    }
    while (options.length) {
      let roll = Math.random() * options.reduce((sum, o) => sum + o.weight, 0);
      const choice = options.find(o => (roll -= o.weight) <= 0) ?? options[options.length - 1];
      const release = claimPeople(choice.people);
      if (release) {
        choice.people.forEach(person => tried.add(person));
        return { kind: choice.kind, people: choice.people, release };
      }
      options = options.filter(o => o !== choice);
    }
    return null;
  }

  async function enter(c: Casting, token: number, lead: Actor | null): Promise<Actor | null> {
    const look = costume(c);
    const pictures = [...Object.values(look.rig.frames).map(f => f.src), ...(look.rig.arm ? [look.rig.arm.src] : [])];
    loading.add(c);
    try { await Promise.all(pictures.map(src => loadArt(src))); }
    catch { return null; }
    finally { loading.delete(c); }
    if (disposed || token !== stamp || guarded() || (lead && !actors.has(lead.id))) return null;
    const spot = place(c.kind, look.rig, look.edges, lead);
    if (!spot) return null;
    const vw = document.documentElement.clientWidth, middle = spot.box.x + spot.box.w / 2;
    // The officers just peek and duck on the first hit. They have no reload or three-hit poses.
    const singlePeek = c.kind === "peek" && !look.rig.frames.nauseous;
    const tough = singlePeek ? 1 : preview?.tough || ({ classic: pick([1, 2]), wave: pick([1, 2]), peek: pick([2, 3, 3]), serenade: 2, backflip: 1, caroler: 2, trio: pick([2, 3]) } satisfies Record<Kind, number>)[c.kind];
    const actor: Actor = {
      id: ++serial, kind: c.kind, people: c.people, name: look.name, rig: look.rig, ...spot, lift: liftFor(c.kind, look.rig, spot),
      talk: spot.edge === "corner-left" || middle < vw * .38 ? "right" : spot.edge === "corner-right" || middle > vw * .62 ? "left" : "center",
      phase: "rise", frame: c.kind === "peek" && spot.edge !== "corner-left" && Math.random() < .6 ? "hello" : look.frame,
      bubble: "", mood: "", notes: "", fast: false, slow: false,
      hits: 0, toughness: tough, hittable: false, incoming: false, girl: 1, bury: 0, holding: false,
      release: c.release, run: null, lead: null, companion: null,
    };
    since.set(actor, performance.now());
    actors.set(actor.id, actor);
    commit();
    return actor;
  }

  async function appear() {
    if (actors.size || disposed) return;
    if (guarded()) { schedule(850); return; }
    const allowed: Kind[] | null = forced === "duet" ? ["serenade"] : forced ? [forced] : roadTaken() ? ["classic", "wave"] : null;
    const c = cast(allowed, lastPeople);
    if (!c) {
      if (castings.some(k => k.casts.some(people => people.every(p => !gone.has(p))))) schedule(forced ? 1000 : 4000);
      return;
    }
    const token = ++stamp;
    pause();
    loadingArt = true;
    const actor = await enter(c, token, null).finally(() => { loadingArt = false; });
    if (!actor) { c.release(); if (!disposed && !actors.size) schedule(guarded() ? 1200 : 1700); return; }
    lastPeople = actor.people;
    lastKind = actor.kind;
    markDebut(actor.people);
    begin(actor);
    void duet(actor, token);
  }

  /** Wide desktops only: now and then a second singer joins in (Braeden's guitar with the carolers). */
  async function duet(lead: Actor, token: number) {
    if (forced !== "duet" && (forced || window.innerWidth < 1280 || Math.random() > .35)) return;
    if (lead.kind !== "serenade" && lead.kind !== "caroler" && lead.kind !== "trio") return;
    await new Promise<void>(resolve => { duetTimer = window.setTimeout(resolve, 1100); });
    if (disposed || token !== stamp || !actors.has(lead.id) || actors.size > 1 || lead.phase === "retreat" || guarded()) return;
    const c = cast(lead.kind === "serenade" ? ["trio", "caroler"] : ["serenade"], lead.people);
    if (!c) return;
    const companion = await enter(c, token, lead);
    if (!companion) { c.release(); return; }
    companion.lead = lead;
    lead.companion = companion;
    lastPeople = [...lead.people, ...companion.people];
    begin(companion);
  }

  function begin(actor: Actor) {
    if (preview) env.history(`${actor.kind}:${actor.people.join("+")}`);
    const intro: Record<Kind, string> = {
      classic: `${actor.name} pops out of the snow and winds up a snowball.`,
      wave: `${actor.name} pops up and waves hello, then winds up a snowball.`,
      serenade: "Braeden pops up in his sombrero and serenades you on guitar.",
      backflip: "Dylan pops up and tries a backflip.",
      peek: `${actor.name} peeks up from the bottom of the screen.`,
      caroler: "A caroler pops up singing Fa la la.",
      trio: "Three carolers pop up singing.",
    };
    env.say(`${intro[actor.kind]} Press Alt Shift S to throw a snowball at ${actor.name}.`);
    perform(actor);
  }

  /** How long each move stays in the air (ms): rising, a throw (the crew's wind-up and release, a
   *  peek's dip, raised snowball and hurl, the scoop that reloads), the backflip and its landing, a duck. */
  const moveMs: Readonly<Record<string, number>> = {
    rise: 720, throw: 640, toss: 460, windup: 480, rewind: 480, release: 380, scoop: 260, dip: 230, cock: 820, hurl: 460,
    crouch: 440, flip: 1140, land: 320, duck: 880, indignant: 380, lob: 750,
  };
  /** Out of a drive-by's way: their usual retreat, once a move already under way has finished (unless time's up). */
  function makeWay(actor: Actor, urgent: boolean) {
    if (!actors.has(actor.id) || actor.phase === "retreat" || actor.phase === "bail") return;
    const midMove = performance.now() - (since.get(actor) ?? 0) < (moveMs[actor.phase] ?? 0);
    if (!urgent && (actor.incoming || midMove)) return;
    actor.incoming = false;
    // Flip-book acts (the strum, the backflip) show no single pose: they leave on a standing one.
    const still = actor.frame || (actor.rig.frames.s1 ? "s1" : actor.rig.frames.f5 ? "f5" : Object.keys(actor.rig.frames)[0]);
    set(actor, { hittable: false, frame: still, bubble: "", notes: "", mood: "", fast: false });
    play(actor, wait => retreat(actor, wait));
  }

  /** The visitor throws: scared faces while the ball is on its way, the reaction when it lands. */
  function counter(actor: Actor, at?: Point) {
    if (!actors.has(actor.id) || !actor.hittable || actor.incoming || guarded()) return;
    actor.incoming = true;
    set(actor, { hittable: false, bubble: "", ...(actor.rig.frames.scared && { frame: "scared", phase: "idle" }) });
    const target = at ?? anchor(actor, actor.rig.faces[Math.min(actor.girl, actor.rig.faces.length - 1)]);
    // A ball that never lands counts as a miss, and they leave.
    play(actor, async wait => { await wait(2600); actor.incoming = false; await retreat(actor, wait); });
    void visitorThrow(target, { splat: "none", onImpact: () => impact(actor, target) });
  }
  function impact(actor: Actor, at: Point) {
    if (disposed || !actors.has(actor.id) || !actor.incoming) return;
    actor.incoming = false;
    actor.hits++;
    splash(at, "puff");
    if (actor.kind === "trio") {
      const p = stagePoint(actor, at);
      if (p) actor.girl = actor.rig.faces.reduce((best, face, i) => Math.abs(face[0] - p.x) < Math.abs(actor.rig.faces[best][0] - p.x) ? i : best, 0);
    }
    const done = actor.hits >= actor.toughness;
    if (done) { actor.people.forEach(person => gone.add(person)); env.dismissed([...gone].join(" ")); }
    ragdoll(actor, done ? 1.2 : .85, at);
    react(actor, done);
  }

  /** Throw at a character by id (the throw-back button), or at the newest one that can be hit. */
  function shoot(id?: number) {
    const target = id !== undefined ? actors.get(id) : [...actors.values()].reverse().find(a => a.hittable && !a.incoming);
    if (target) counter(target);
  }

  function conditions() {
    if (guarded()) {
      if (actors.size) clearAll(2500);
      else { stamp++; pause(); cancelPending(); }
    } else if (!actors.size) schedule();
  }
  function resize() { if (actors.size) clearAll(1600); else conditions(); }
  // Scrolled so a control, or the living room, is now under someone: they sink away at once (no
  // vanishing mid-act), and whatever is under them works again as soon as they start to go.
  function afterScroll() {
    window.clearTimeout(scrollCheck);
    if (!actors.size) return;
    scrollCheck = window.setTimeout(() => {
      const room = roomFloor();
      for (const actor of [...actors.values()]) {
        const { x, y, w, h } = actor.box;
        const beneath = document.elementFromPoint(Math.min(window.innerWidth - 2, Math.max(2, x + w * .5)), y + Math.min(h * .4, (h - actor.cut) * .6));
        if (beneath?.closest(offLimits) || y + (h - actor.cut) * .2 < room) leave(actor);
      }
    }, 160);
  }
  function leave(actor: Actor) {
    if (!actors.has(actor.id) || ["retreat", "sunk", "settle", "bail"].includes(actor.phase)) return;
    // No single frame is selected mid-flip and the actor is already click-through.
    // On scroll, wait for his feet to return before switching to the retreat pose.
    if (actor.phase === "flip") {
      const elapsed = performance.now() - (since.get(actor) ?? 0);
      after(actor, () => leave(actor), Math.max(40, moveMs.flip - elapsed));
      return;
    }
    actor.incoming = false;
    play(actor, wait => retreat(actor, wait));
  }
  const pointer = (event: PointerEvent) => { start = { clientX: event.clientX, clientY: event.clientY, pointerType: event.pointerType }; };
  function aimAt(at: Point, type: string, under: Element) {
    if (!actors.size || guarded() || under.closest(offLimits)) return false;
    const reach = reachSamples(touchReach(type));
    const hit = [...actors.values()].reverse().find(a => a.hittable && !a.incoming && reach.some(([dx, dy]) => inkAt(a, at.x + dx, at.y + dy)));
    if (!hit) return false;
    counter(hit, at);
    return true;
  }
  function click(event: MouseEvent) {
    if (alreadyThrew() || !event.detail || event.button || event.defaultPrevented || !(event.target instanceof Element) || !isTap(start, event)) return;
    if (aimAt({ x: event.clientX, y: event.clientY }, start.pointerType, event.target)) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }
  // Caught by the site-wide snowball fight: a quick jolt, no score.
  function struck(event: Event) {
    if (!(event.target instanceof Element) || !env.host()?.contains(event.target)) return;
    const root = event.target.closest<HTMLElement>("[data-actor]");
    const actor = root ? actors.get(Number(root.dataset.actor)) : undefined;
    if (actor?.hittable && !actor.incoming) ragdoll(actor, .55, (event as CustomEvent<{ from?: Point }>).detail?.from);
  }

  const abort = new AbortController(), signal = abort.signal;
  const focusOut = () => queueMicrotask(() => { if (!disposed) conditions(); });
  const stopVisibility = subscribePageVisibility(conditions);
  const stopMotion = subscribeReducedMotion(conditions);
  window.addEventListener(snowballTimeoutEvent, conditions, { signal });
  // The ladder stage is a portal, not a dialog. Its closing event wakes the
  // cast even when the player finishes the rescue without moving focus.
  window.addEventListener("mems:ladder-screen", conditions, { signal });
  document.addEventListener("focusin", event => { if (!env.host()?.contains(event.target as Node)) conditions(); }, { signal });
  document.addEventListener("focusout", focusOut, { signal });
  document.addEventListener("keydown", event => {
    if (event.altKey && event.shiftKey && !event.ctrlKey && !event.metaKey && !event.repeat && event.code === "KeyS" && !guarded()) {
      const target = [...actors.values()].reverse().find(a => a.hittable && !a.incoming);
      if (!target) return;
      event.preventDefault();
      counter(target);
    }
  }, { signal });
  signal.addEventListener("abort", registerSnowTarget(aimAt));
  document.addEventListener("pointerdown", pointer, { signal, passive: true, capture: true });
  document.addEventListener("pointermove", hover, { signal, passive: true, capture: true });
  // On the window: a tap on a pop-up is theirs before the site-wide fight's document listener
  // can take it as a plain throw (phones have no hover to mark the aim first).
  window.addEventListener("click", click, { signal, capture: true });
  document.addEventListener("scroll", afterScroll, { signal, passive: true, capture: true });
  document.addEventListener("mems:snow-hit", struck, { signal });
  window.addEventListener("resize", resize, { signal, passive: true });
  const dialogs = new MutationObserver(changes => {
    const changed = changes.some(change => change.type === "attributes" ||
      [...change.addedNodes, ...change.removedNodes].some(node => node instanceof Element &&
        (node.matches('dialog,[aria-modal="true"]') || node.querySelector('dialog,[aria-modal="true"]'))));
    if (changed) conditions();
  });
  dialogs.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["open", "aria-modal", "aria-expanded"] });
  schedule();

  return {
    shoot,
    stop() {
      disposed = true; stamp++; pause(); cancelPending();
      stopVisibility(); stopMotion(); effects.dispose();
      abort.abort(); dialogs.disconnect(); lane.stop();
      for (const actor of actors.values()) { halt(actor); actor.release(); }
      actors.clear();
    },
  };
}
