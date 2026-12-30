/**
 * Reproducible in-memory model test, separate from DOM clicks. Each counted
 * press reaches production act() and changes patient state or the timeline.
 * Time advancement, patient creation, locked controls, empty writes, and
 * post-completion probes never count toward the requested total.
 *
 * Run from the repo root with two seeds for 2M changes. Pair this with
 * action-audit-quiz.ts for a combined 50M changes.
 *   node --import tsx scripts/lead-ii/action-audit.ts 1000000 1139039
 *   node --import tsx scripts/lead-ii/action-audit.ts 1000000 280618
 * Replay a failure by passing a large enough count, then its episodeSeed.
 * The test includes requests that produce only a warning in the timeline.
 * It does not validate any treatment or any medical threshold.
 */
import { act, advance, createPatient, requireVascularAccess, CALLS, SETTINGS, IMPRESSIONS,
  type Action, type Patient } from "@/lib/lounge/games/lead-ii/patient";
import { MODEL } from "@/lib/lounge/games/lead-ii/clinical";
import { SIM_LAB } from "@/lib/lounge/games/lead-ii/simLabClinical";
import { listLiveMonitorRhythms } from "@/lib/lounge/games/lead-ii/ecg/rhythmSelectors";
import { getRateControl } from "@/lib/lounge/games/lead-ii/ecg/rhythmRateControl";
import { disarmOnPause } from "@/components/lounge/games/lead-ii/interruption";
import type { RhythmId } from "@/lib/lounge/games/lead-ii/ecg/types";

const target = Number(process.argv[2] ?? "100000");
const seed = Number(process.argv[3] ?? "1139039");
if (!Number.isSafeInteger(target) || target < 1 || !Number.isInteger(seed) || seed < 1 || seed > 0xffffffff)
  throw new Error("Expected a positive action count and a nonzero uint32 seed");
let rng = seed;
function rand(max:number) {
  rng ^= rng << 13;
  rng ^= rng >>> 17;
  rng ^= rng << 5;
  return (rng >>> 0) % max;
}
function pick<T>(items:readonly T[]):T { return items[rand(items.length)]; }
const rhythms = listLiveMonitorRhythms().map(r => r.id);
const counts:Record<string,number> = {};
const starts:Record<string,number> = {};
const modes = { free:0, call:0, lab:0 };
const outcomes = { won:0, lost:0, playing:0 };
const seen = new Set<string>();
let changed = 0, attempted = 0, ignored = 0, unchanged = 0;
let episodes = 0, episodeSeed = seed, step = 0;
let advances = 0, pauses = 0, terminalProbes = 0, sameFrame = 0;
const started = performance.now();
function record(key:string, into:Record<string,number>) {
  into[key] = (into[key] ?? 0) + 1;
}
const normal: Action[] = ["assess","pulse","oxygen","cpr","leads","vagal","consult","pci","bp","twelve",
  "pace","sync","charge","iv","io","checkLine","fluid","norepi","atropine","adenosine","amiodarone",
  "aspirin","calcium","epi","current","pacerRate","energy"];
const free: Action[] = ["motion","noOutput","rate","rhythm","lidocaine"];
const values = [0,0,0,0,0,0,0,0,0,0,1/60,0.125,0.5,1,3,10,12,31,63,181];
const pressors:Action[] = ["increaseNorepi","weanNorepi","stopNorepi"];
const settings = ["current","pacerRate"] as const;

function pickInput(p:Patient):Action {
  if (!p.connected && rand(3)) return "connect";
  if (p.twelve && !p.reviewed && rand(2)) return "reviewed";
  if (p.charge === "ready" && !p.cpr && !rand(4)) return "shock";
  if (p.support.norepiLevel && !rand(3)) return pick(pressors);
  if (p.support.fluidAt != null && !rand(5)) return "stopFluid";
  if (p.infusionAt != null && !rand(5)) return "stopInfusion";
  if (p.cpr && !rand(8)) return "cycle";
  if (p.pacing && !rand(3)) return pick(settings);
  if (!p.scenario && !rand(4)) return pick(free);
  if (p.scenario && !p.simLab && !rand(13)) return "impression";
  if (p.support.access !== "none" && !p.support.patent && !rand(3)) return "checkLine";
  return pick(normal);
}
function argument(p:Patient,id:Action): number | RhythmId | undefined {
  if (id === "rhythm") return pick(rhythms);
  if (id === "impression") return rand(IMPRESSIONS.length);
  if (id === "energy") return pick(SETTINGS.energies);
  if (id === "rate") {
    const r = getRateControl(p.rhythm);
    if (r?.kind === "adjustable") return r.minBpm + rand(r.maxBpm - r.minBpm + 1);
    return;
  }
  if (id === "current" || id === "pacerRate") {
    const s = SETTINGS[id];
    if (rand(2)) return s.min + rand(1+(s.max-s.min)/s.step)*s.step;
    const n=p[id];
    return n === s.min || (n < s.max && rand(2)) ? n+s.step : n-s.step;
  }
}
function check(p:Patient, before:number) {
  if (!Number.isFinite(p.time) || p.time < before) throw Error("clock");
  if (!Number.isFinite(p.rate + p.rr + p.etco2 + p.perfusion + p.spo2) ||
      p.rate < 0 || p.rr < 0 || p.etco2 < 0 || p.spo2 < 0 || p.spo2 > 100) throw Error("invalid numeric");
  if (!p.support.required) throw Error("lost line requirement");
  if (p.events.length > MODEL.maxTimeline || p.unsafe.length > MODEL.maxTimeline ||
      p.events[p.events.length-1]?.at > p.time) throw Error("timeline");
  if (p.pacing && (p.sync || p.cpr || p.charge !== "off")) throw Error("therapy exclusion");
  if (p.current < SETTINGS.current.min || p.current > SETTINGS.current.max ||
      p.pacerRate < SETTINGS.pacerRate.min || p.pacerRate > SETTINGS.pacerRate.max ||
      p.current % SETTINGS.current.step || p.pacerRate % SETTINGS.pacerRate.step ||
      !SETTINGS.energies.some(e => e===p.energy)) throw Error("invalid setting");
  if (p.nibpAt != null && (p.nibpAt > p.time || !p.pulse)) throw Error("invalid cuff sample");
  if (p.scenario && p.caseId !== p.scenario.id) throw Error("case switch");
}
// act() can return a fresh copy for an unchanged slider. Only count a
// changed setting, an event emitted by the simulation, or a time change.
function tookEffect(a:Patient,b:Patient) {
  return a.events !== b.events || a.rate !== b.rate || a.time !== b.time ||
    a.current !== b.current || a.pacerRate !== b.pacerRate || a.energy !== b.energy;
}

const initialAccess:Action[] = ["assess","pulse","connect","iv","checkLine","bp","consult","norepi","increaseNorepi","weanNorepi","stopNorepi"];
let progress = 0, unsafeOrAccessMessage = 0;
while (changed < target) {
  episodeSeed = rng >>> 0;
  const mode = pick(["free","call","lab","free"] as const);
  const id=mode==="free" ? undefined : mode==="lab" ? pick(SIM_LAB).id : pick(CALLS).id;
  let p = requireVascularAccess(createPatient(rand(0x100000000), id, pick(rhythms)));
  const profile = rand(8);
  const limit = profile === 0 ? 96 : 24 + rand(40);
  record(mode+":"+(id ?? p.rhythm), starts);
  episodes++;
  let last:Action = "assess";
  let value:number | RhythmId | undefined;
  try {
    for (step=0; step < limit && changed < target && p.outcome === "playing"; step++) {
      const fixed = profile===1 && step < initialAccess.length;
      const elapsed = fixed ? step===6 ? SETTINGS.bpSec : 0.2 : profile===2 ? 0 : pick(values);
      if (elapsed) {
        const prior=p;
        p=advance(p,elapsed);
        advances++;
        check(p,prior.time);
        if (p.outcome !== "playing") break;
      }
      if (!rand(73)) {
        p=disarmOnPause(p);
        if (p.charge!=="off") throw Error("pause did not disarm");
        pauses++;
      }
      const action:Action = fixed ? initialAccess[step] :
        profile===3 && step%4 ? last : pickInput(p);
      value=argument(p,action);
      last=action;
      const time=p.time, n=p.events.length, charge=p.charge, priorRate=p.rate;
      const q=act(p,action,value);
      attempted++;
      if (time!==p.time || p.events.length!==n || p.charge!==charge || p.rate!==priorRate)
        throw Error("mutated snapshot");
      check(q,time);
      if (p.scenario && (q.scenario!==p.scenario || q.caseId!==p.caseId)) throw Error("switched cases");
      if (q===p) ignored++;
      else if (!tookEffect(p,q)) unchanged++;
      else {
        changed++;
        modes[mode]++;
        if (!elapsed && step>0) sameFrame++;
        if (q.unsafe!==p.unsafe || q.message.startsWith("No verified vascular") || q.message.startsWith("Check line patency") ||
          q.message.startsWith("This simulated order requires")) unsafeOrAccessMessage++;
        record(action,counts);
        seen.add(q.rhythm);
        if (changed >= progress + 100000) {
          progress=changed;
          console.log(JSON.stringify({seed,changed,attempted,episodes,seconds:Math.round((performance.now()-started)/1000)}));
        }
      }
      p=q;
    }
    outcomes[p.outcome]++;
    if (p.outcome!=="playing") {
      if (act(p,"assess")!==p || advance(p,1)!==p) throw Error("closed case mutated");
      terminalProbes++;
    }
  } catch (error) {
    console.error(JSON.stringify({seed,episodeSeed,episodes,step,changed,attempted,mode,id,last,value,
      time:p.time,rhythm:p.rhythm,events:p.events.slice(-4)}));
    throw error;
  }
}
const sum=(o:Record<string,number>)=>Object.values(o).reduce((a,b)=>a+b,0);
if (sum(counts)!==target || sum(modes)!==target || attempted!==changed+ignored+unchanged) throw Error("count mismatch");
console.log(JSON.stringify({seed,target,attempted,changed,ignored,unchanged,unsafeOrAccessMessage,sameFrame,
  episodes,advances,pauses,terminalProbes,modes,outcomes,counts,starts,rhythms:seen.size,
  catalog:rhythms.length,seconds:(performance.now()-started)/1000}));
