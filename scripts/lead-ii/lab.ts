import assert from "node:assert/strict";
import test from "node:test";
import { deck, drills, tiers } from "@/lib/lounge/games/lead-ii/advanced";
import { LAB_TIMINGS, EP_NAMES, epEvidence } from "@/lib/lounge/games/lead-ii/clinical";
import { DEFAULT_ARTIFACT } from "@/lib/lounge/games/lead-ii/ecg/artifacts";
import { teachingSvt } from "@/lib/lounge/games/lead-ii/ecg/generators/svtMechanismsGenerator";
import { createPatient } from "@/lib/lounge/games/lead-ii/patient";
import { SignalRing, HZ } from "@/components/lounge/games/lead-ii/monitorSignal";
import { isScoreLevel } from "@/lib/lounge/games/lead-ii/scoring/submission";

test("Rhythm Lab covers three unranked tiers with cited, answerable adult exercises", () => {
  assert.equal(new Set(drills.map(d => d.id)).size, 31);
  assert.equal(new Set(drills.map(d => d.observation + d.question + JSON.stringify(d.timing))).size, drills.length);
  assert.deepEqual(tiers.map(t => deck(t.id, 1).length), [6, 10, 15]);
  for (const d of drills) {
    assert.equal(isScoreLevel(d.tier), false);
    assert.ok(Number.isInteger(d.answer) && d.choices[d.answer],d.id);
    assert.ok(d.choices.length >= 3 && new Set(d.choices).size === d.choices.length);
    assert.ok(d.observation && d.question && d.why && d.limit);
    assert.equal(new URL(d.source).protocol, "https:");
  }
});

test("shuffling and missed-case retry preserve every answer without leaking other tiers", () => {
  for (const {id} of tiers) {
    const a = deck(id,55);
    assert.deepEqual(a,deck(id,55));
    assert.notDeepEqual(a,deck(id,57));
    assert.deepEqual(deck(id,55,[]),[]);
    const missed = [a[0].id,a[1].id];
    const other = drills.find(d => d.tier !== id)!;
    assert.deepEqual(new Set(deck(id,55,[...missed, other.id]).map(d => d.id)),new Set(missed));
    for (const card of a) {
      const original = drills.find(d => d.id === card.id)!;
      assert.equal(card.choices[card.answer],original.choices[original.answer]);
    }
  }
});

test("every case supplies live samples and paper, with the same ventricular rate across EP examples", () => {
  const variants = new Set<string>();
  for (const card of drills) {
    const ring = new SignalRing();
    const rate = ring.update({...createPatient(1,undefined,card.rhythm),time:12,study:card.timing},"II");
    const {points} = ring.strip(10);
    assert.equal(points.length,6*HZ,card.id);
    assert.ok(points.every(p => Number.isFinite(p.mv)),card.id);
    if (card.timing) {
      assert.equal(rate,167,card.id);
      variants.add(JSON.stringify(points.map(p => p.mv.toFixed(4))));
    }
  }
  assert.equal(variants.size,4);
});

test("AVNRT timing examples include a deliberately unclassified case and match the drawn A, H and V sequence", () => {
  const expected = [20,205,100,135];
  for (const [i,t] of LAB_TIMINGS.entries()) {
    assert.equal(t.ah+t.ha,t.cycle);
    assert.equal(t.cycle,360);
    assert.equal(epEvidence(t).label, EP_NAMES[i]);
    assert.equal(epEvidence(t).va,expected[i]);
    const card = drills.find(d => d.id === "timing-"+i)!;
    assert.equal(card.choices[card.answer],EP_NAMES[i]);
    const generate = teachingSvt(t);
    const config = {rhythmId:"atrial.avnrt" as const,heartRate:167,sampleRateHz:HZ,artifact:DEFAULT_ARTIFACT,variantSeed:1};
    for (const start of [0,1800]) {
      const all = generate(config,start,start+6);
      const bounds = [0,0.031,0.1357,0.36,1.014,2.351,2.791,4.723,6];
      const pieces = bounds.slice(1).map((b,n) => generate(config,start+bounds[n],start+b));
      assert.deepEqual(pieces.flatMap(s => s.events),all.events);
      const samples = pieces.flatMap(s => s.points);
      assert.equal(samples.length,6*HZ);
      samples.forEach((p,n) => {
        assert.equal(p.t,all.points[n].t);
        assert.ok(Math.abs(p.mv-all.points[n].mv)<1e-12);
      });
      const qrs = all.events.filter(e => e.kind === "qrs-narrow");
      assert.ok(qrs.length >= 16);
      for (const q of qrs.slice(0,-1)) {
        const atrium = all.events.find(e => e.kind === "p-wave" && e.tSec > q.tSec)!;
        assert.ok(Math.abs((atrium.tSec-q.tSec)*1000-expected[i])<1e-6);
      }
    }
  }
});

import { WAVEFORM_GENERATORS } from "@/lib/lounge/games/lead-ii/ecg/waveform";
import { getRateControl } from "@/lib/lounge/games/lead-ii/ecg/rhythmRateControl";

test("fixed flutter and AV block presets count ventricular complexes rather than atrial waves", () => {
  for (const [id, atrial, ventricular] of [
    ["atrial.flutter",300,100], ["av-block.2-1",60,30], ["av-block.third-degree",85,30],
    ["av-block.second-mobitz-i",60,45], ["av-block.second-mobitz-ii",55,37],
  ] as const) {
    const control = getRateControl(id);
    assert.ok(control?.kind === "locked-fixed");
    const {events} = WAVEFORM_GENERATORS[id]!({rhythmId:id,heartRate:control.fixedBpm,
      variantSeed:1,artifact:DEFAULT_ARTIFACT,sampleRateHz:HZ},0,60);
    assert.equal(events.filter(e => ["flutter-wave","p-wave"].includes(e.kind)).length,atrial,id);
    assert.equal(events.filter(e => e.kind.startsWith("qrs-")).length,ventricular,id);
    assert.equal(control.fixedBpm,ventricular,id);
    if (id === "atrial.flutter") assert.equal(control.lockLabel,"3:1");
    if (id === "av-block.third-degree") assert.equal(createPatient(1,"10").rate,ventricular);
  }
});

import { revealAt } from "@/components/lounge/games/lead-ii/titleTiming";
test("the title reveals the printed complexes in time with the two returning beat cues", () => {
  const beats = [3.94,4.69];
  const x = (t:number) => revealAt(t,3,beats);
  assert.equal(x(3),0.5);
  assert.equal(x(beats[0]),967/1536);
  assert.equal(x(beats[1]),1255/1536);
  assert.equal(x(5.49),1);
  for (let t=3; t<5.49; t+=0.01) assert.ok(x(t) <= x(t+0.01));
  assert.equal(revealAt(3,3,[]),1);
});
