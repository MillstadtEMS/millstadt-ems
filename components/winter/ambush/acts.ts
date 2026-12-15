import { prefersReducedMotion as reducedMotion } from "@/lib/motion";
import { snowedIn } from "./art";
import { after, atFrame, pick, play, type Actor, type Env, type Wait } from "./actor";
import type { createEffects } from "./effects";

const soloSong = ["♪ Fa la la la la…", "♪ Deck the halls!", "♪ …la la la la ♪", "♪ Jingle bells!"];
const trioSong = ["♪ Deck the halls with boughs of holly…", "♪ Fa la la la la, la la la la!", "♪ Jingle bells, jingle bells…", "♪ We wish you a merry Christmas!"];

// Every act runs through the same cancellable script so an impact can interrupt a pose.
type Stage = {
  env: Env;
  effects: ReturnType<typeof createEffects>;
  set: (actor: Actor, patch: Partial<Actor>) => void;
  remove: (actor: Actor) => void;
};

export function createActs({ env, effects, set, remove }: Stage) {
  const { anchor, element, pelt, peltFromArm, splash } = effects;
  /**
   * The crew's throw: the wind-up picture (snowball up in the cocked hand) holds long enough to read,
   * leaning back, then the release picture snaps forward and the ball leaves that hand.
   */
  async function volley(actor: Actor, wait: Wait, phase: "windup" | "rewind" = "windup") {
    // ("rewind": the same wind-up, coming back up from a scoop.)
    set(actor, { phase, frame: "windup", hittable: false });
    await wait(reducedMotion() ? 260 : 480);
    set(actor, { phase: "release", frame: "release" });
    // The ball leaves the release pose's hand the moment that picture is up, at the size it was held.
    atFrame(actor, () => { if (actor.rig.ball) pelt(actor, actor.rig.ball, actor.rig.ballR); });
    await wait(380);
  }
  /** Standing in the drift after a wave: bend down for a handful of snow, come up with it packed. */
  async function scoop(actor: Actor, wait: Wait) {
    if (reducedMotion()) return false;
    set(actor, { phase: "scoop", hittable: false });
    await wait(260);
    return true;
  }
  async function ready(actor: Actor, pose: string, wait: Wait, duration: number) {
    set(actor, { phase: "idle", frame: pose, hittable: true });
    env.say(`${actor.name} threw a snowball at you. Use the throw-back button or press Alt Shift S to return it.`);
    if (!actor.hits && !actor.lead && !actor.companion) {
      await wait(320);
      set(actor, { bubble: actor.kind === "classic" ? "Scene’s safe!" : "All clear!" });
      await wait(1650);
      set(actor, { bubble: "" });
      duration -= 1970;
    }
    await wait(duration);
  }
  /**
   * A peek's throw: duck down out of sight to scoop up snow, pop back up with the snowball held high
   * in the waving hand (wind-up, leaning back), then let fly: the hand opens toward the visitor, the
   * body lunges, and the ball leaves that hand. Then a grin (or a wink) while they wait to be hit.
   */
  async function pitch(actor: Actor, wait: Wait) {
    const { rig } = actor;
    if (!rig.frames.windup || !rig.ball) return;
    set(actor, { phase: "dip", hittable: false, bubble: "" });
    await wait(reducedMotion() ? 0 : 230);
    set(actor, { phase: "cock", frame: "windup" });
    await wait(reducedMotion() ? 420 : 820);
    // The ball leaves the raised hand as the arm whips through: the follow-through picture holds a
    // beat, then she comes back up into her wave.
    const follow = Boolean(rig.frames.follow) && !reducedMotion();
    set(actor, { phase: "hurl", frame: follow ? "follow" : "throw" });
    atFrame(actor, () => { pelt(actor, rig.ball!, rig.ballR); });
    env.say(`${actor.name} throws a snowball at you. Press Alt Shift S to throw one back.`);
    if (follow) { await wait(170); set(actor, { frame: "throw" }); await wait(290); } else await wait(460);
    set(actor, { phase: "idle", frame: rig.after ?? "throw", hittable: true });
  }
  /**
   * Mylie and Gabby: every hit heaps more snow on them (a lumpy mound that thumps up a step); the last
   * one buries them to the eyes. Mylie wriggles under it ("Mmmph!"), sinks into the heap, and the heap
   * settles away. Gabby bursts out of a puff of snow sitting in a snowbank with her arms folded,
   * glaring, before she goes.
   */
  async function snowedUnder(actor: Actor, wait: Wait, done: boolean) {
    set(actor, { phase: "hit", frame: actor.rig.frames.scared ? "scared" : actor.frame, bury: Math.min(1, actor.hits / actor.toughness), bubble: "" });
    if (!done) {
      env.say(`Direct hit! The snow piles up around ${actor.name}.`);
      await wait(650);
      set(actor, { phase: "idle", hittable: true, bubble: pick(["Hey!", "Brrr!", "No fair!"]) });
      await wait(1700);
      set(actor, { bubble: "" });
      await wait(5000);
      return;
    }
    env.say(`Direct hit! ${actor.name} is snowed in up to her eyes and sinks out of sight.`);
    await wait(700);
    if (!actor.rig.frames.buried) {
      set(actor, { phase: "muffled", bubble: "Mmmph!" });
      await wait(1800);
      set(actor, { phase: "sunk", bubble: "" });
      await wait(reducedMotion() ? 300 : 720);
      set(actor, { phase: "settle" });
      await wait(reducedMotion() ? 200 : 520);
      remove(actor);
      return;
    }
    poof(actor);
    await wait(70);
    set(actor, { phase: "buried", frame: "buried", bury: 0 });
    await wait(300);
    set(actor, { bubble: "Seriously?!", mood: "cross" });
    await wait(1800);
    set(actor, { bubble: "", mood: "" });
    await retreat(actor, wait, true);
  }
  /** A burst of snow over a character's middle (it covers a picture swap without any blending). */
  function poof(actor: Actor) {
    const { W, H } = actor.rig, mid = H * actor.rig.visible * .62;
    [[.5, 1], [.3, .8], [.7, .8], [.42, .55], [.58, .55]].forEach(([u, k], i) => after(actor, () => {
      const at = anchor(actor, [W * u, mid - H * .18 * (1 - k)]);
      splash(at, "smack", Math.min(170, actor.box.w * .5) * k);
    }, i * 35));
  }
  async function sing(actor: Actor, wait: Wait, lines: number) {
    const song = actor.kind === "trio" ? trioSong : soloSong;
    let line = Math.floor(Math.random() * song.length);
    for (let i = 0; i < lines; i++) { set(actor, { bubble: song[line++ % song.length] }); await wait(1900); }
  }
  async function finale(actor: Actor, wait: Wait) {
    set(actor, { phase: "pose", frame: "s4", bubble: "¡Olé!", notes: "", fast: false });
    await wait(700);
    set(actor, { frame: "s1" });
    await wait(900);
  }
  async function retreat(actor: Actor, wait: Wait, slow = false) {
    // A keyboard user on the throw-back button keeps the character until they move on.
    while (actor.hittable && element(actor)?.contains(document.activeElement)) await wait(1200);
    set(actor, { phase: "retreat", hittable: false, bubble: "", notes: "", slow });
    // Snow heaped on them: they sink into it, then the heap settles away below the floor line, and
    // only then are they gone (an empty heap never stands there, or vanishes).
    await wait(actor.bury > 0 ? (reducedMotion() ? 520 : 900) : slow ? 1080 : 520);
    remove(actor);
  }

  function perform(actor: Actor) {
    play(actor, async wait => {
      switch (actor.kind) {
        case "classic":
          await wait(720);
          await volley(actor, wait);
          await ready(actor, Math.random() < .35 ? "wave" : "boo", wait, 8500);
          break;
        case "wave":
          await wait(720);
          set(actor, { phase: "wave", hittable: true });
          await wait(1720);
          await volley(actor, wait, await scoop(actor, wait) ? "rewind" : "windup");
          await ready(actor, "wave", wait, 8000);
          break;
        case "serenade":
          await wait(700);
          set(actor, { phase: "pose", hittable: true, bubble: "¡Feliz Navidad!" });
          await wait(1600);
          set(actor, { phase: "strum", frame: "", bubble: "", notes: "song" });
          await wait(1840 * 2);
          await finale(actor, wait);
          break;
        case "backflip":
          await wait(650);
          set(actor, { phase: "wave", hittable: true, bubble: "Watch this!" });
          await wait(1550);
          // Shift the weight over the toes before cutting to the bent-knee pose.
          set(actor, { phase: "crouch", bubble: "" });
          await wait(118);
          set(actor, { frame: "f1" });
          await wait(302);
          if (!reducedMotion()) {
            set(actor, { phase: "flip", frame: "", hittable: false });
            // The opening pose's left boot meets the stationary snow line 84% through
            // flipArc. Keep the puff at the floor even if the next paint runs late.
            await wait(941);
            splash({ x: actor.box.x + actor.box.w * .39, y: actor.box.y + actor.box.h - actor.cut - 1 },
              "puff", Math.min(45, actor.box.w * .42));
            await wait(179);
          }
          set(actor, { phase: "land", frame: "f5", hittable: true, bubble: "Ta-da!" });
          await wait(1900);
          set(actor, { bubble: "" });
          await wait(1500);
          break;
        case "peek":
          await wait(720);
          if (actor.frame === "hello") { set(actor, { phase: "wave", hittable: true }); await wait(1600); }
          else { set(actor, { phase: "idle", hittable: true }); await wait(900); }
          // Everyone with a wind-up picture throws for real (Braeden, guitar in hand, just peeks).
          await pitch(actor, wait);
          await wait(7000);
          break;
        case "caroler":
        case "trio":
          await wait(700);
          set(actor, { phase: "sing", hittable: true, notes: "song" });
          await sing(actor, wait, actor.kind === "trio" ? 4 : 3);
          set(actor, { bubble: "♪ Merry Christmas! ♪" });
          await wait(1600);
          break;
      }
      await retreat(actor, wait);
    });
  }

  function react(actor: Actor, done: boolean) {
    play(actor, async wait => {
      switch (actor.kind) {
        case "classic":
        case "wave":
          set(actor, { phase: "hit", frame: "boo" });
          env.say(done ? `Direct hit! ${actor.name} dives back into the snow.` : `Direct hit! ${actor.name} brushes off the snow and reloads.`);
          // Let the double take register before they radio back.
          await wait(220);
          set(actor, { frame: "mad", bubble: done ? "Send backup!" : "Scratch that.", mood: "cross" });
          await wait(1500);
          if (done) break;
          set(actor, { bubble: "", mood: "" });
          // Reload: a quick scoop of snow, then the wind-up with it held high.
          await volley(actor, wait, await scoop(actor, wait) ? "rewind" : "windup");
          await ready(actor, Math.random() < .5 ? "wave" : "boo", wait, 6500);
          break;
        case "peek":
          if (snowedIn(actor.people[0])) { await snowedUnder(actor, wait, done); if (done) return; break; }
          if (done && actor.hits >= 3) {
            // Three in a row: motion sick, green, and slowly sinking away.
            set(actor, { phase: "woozy", frame: "nauseous" });
            env.say(`Three direct hits! ${actor.name} turns a little green and sinks out of sight.`);
            await wait(1800);
            await retreat(actor, wait, true);
            return;
          }
          set(actor, { phase: "hit", frame: "scared" });
          env.say(done ? `Direct hit! ${actor.name} ducks out of sight.` : `Direct hit! ${actor.name} shakes it off.`);
          if (done) { await wait(700); break; }
          await wait(750);
          set(actor, { phase: "idle", frame: "excited" });
          await wait(700);
          await pitch(actor, wait);
          await wait(6000);
          break;
        case "serenade":
          set(actor, { phase: "hit", frame: "s3", notes: "sour", bubble: done ? "¡Ay, ay, ay!" : "¡Ay!", mood: "cross" });
          env.say(done ? "Direct hit! Braeden's serenade is over." : "Direct hit! Braeden hits a sour note but keeps playing, faster.");
          await wait(1500);
          if (done) break;
          set(actor, { phase: "strum", frame: "", fast: true, notes: "song", bubble: "", mood: "", hittable: true });
          await wait(1300 * 2);
          await finale(actor, wait);
          break;
        case "backflip":
          set(actor, { phase: "hit", frame: actor.frame || "f5", bubble: "Whoa!", mood: "cross" });
          env.say("Direct hit! Dylan backflips right out of sight.");
          if (reducedMotion()) { await wait(1500); break; }
          await wait(460);
          set(actor, { frame: "f1" });
          await wait(220);
          if (reducedMotion()) break;
          // The bubble stays where he was while he tumbles away (read for 1.5 s in all).
          set(actor, { phase: "bail", frame: "" });
          await wait(840);
          remove(actor);
          return;
        case "caroler":
        case "trio": {
          // Only the trio throws back (the little one has a hand free); a solo caroler, both mittens
          // on her hymnal, huffs and sings on, louder. (Every bubble stays up at least 1.5 s.)
          const throws = Boolean(actor.rig.arm);
          set(actor, { phase: "duck", bubble: done ? "Fiddlesticks!" : "", mood: "cross", notes: "" });
          env.say(done ? `Direct hit! ${throws ? "The carolers give up and duck away." : "The caroler gives up and ducks away."}`
            : `Direct hit! ${throws ? "The carolers duck, then the littlest lobs a snowball back." : "The caroler ducks, huffs, and sings on louder."}`);
          if (done) { await wait(1500); break; }
          await wait(650);
          // Down in the snow the little one packs a snowball; she comes back up with it held high in her mitten.
          set(actor, { phase: "indignant", bubble: "Hmph!", holding: throws });
          await wait(1500);
          if (throws) {
            // Her forearm snaps forward about the elbow; the ball leaves the mitten at the fastest point.
            set(actor, { phase: "lob", bubble: "" });
            await wait(reducedMotion() ? 0 : 120);
            peltFromArm(actor);
            set(actor, { holding: false });
            await wait(420);
          }
          set(actor, { phase: "sing", bubble: throws ? "♪ …fa la la!" : "♪ FA LA LA LA LA!", mood: "", notes: "song", hittable: true });
          await wait(1900);
          await sing(actor, wait, 1);
          set(actor, { bubble: "" });
          await wait(1100);
          break;
        }
      }
      await retreat(actor, wait);
    });
  }

  return { perform, react, retreat };
}
