import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { createElement } from "react";
import { renderToStaticMarkup as html } from "react-dom/server";
import { act, advance } from "@/lib/lounge/games/lead-ii/patient";
import { SIM_LAB } from "@/lib/lounge/games/lead-ii/simLabClinical";
import { createSimPatient, simFindings } from "@/lib/lounge/games/lead-ii/simLab";

function ui() {
  const load = createRequire(import.meta.url);
  const saved = load.extensions[".css"];
  load.extensions[".css"] = module => { module.exports = {}; };
  try {
    return load("../../components/lounge/games/lead-ii/SimLab.tsx") as typeof import("../../components/lounge/games/lead-ii/SimLab");
  } finally {
    if (saved) load.extensions[".css"] = saved;
    else delete load.extensions[".css"];
  }
}
const {SimLabMenu, SimLabAssessment, SimLabReview} = ui();
const noop = () => {};
const escaped = (s:string) => html(createElement("p",{},s)).slice(3,-4);

test("The chart compares recorded checks without inferring a pulse or revealing an unfinished pressure", () => {
  const render = (p: ReturnType<typeof createSimPatient>) => html(createElement(SimLabAssessment,{p,close:noop,finish:noop}));
  const patient = createSimPatient(SIM_LAB[0].id, 192);
  const loading = act(act(act(patient, "connect"), "assess"), "bp");
  assert.equal(loading.observations?.cuff, undefined);
  const before = advance(loading, 13);
  assert.equal(before.observations?.pulse, undefined);
  assert.equal(before.observations?.cuff?.[0].text, before.nibp+" mmHg");
  const paced = advance(act(act(before,"pace"),"current",100),6);
  const examining = act(act(act(paced,"assess"),"pulse"),"bp");
  assert.equal(examining.observations?.cuff?.length,1);
  const after = advance(examining,13);
  assert.equal(after.observations?.cuff?.length,2);
  assert.notEqual(after.nibp,before.nibp);
  const chart = render(after);
  assert.ok(chart.includes("First and latest checks") && chart.includes(before.nibp) && chart.includes(after.nibp));
  assert.ok(!chart.includes(SIM_LAB[0].diagnosis));
  let later=after;
  for (let i=0;i<12;i++) later=advance(act(later,"bp"),13);
  assert.equal(later.observations?.cuff?.length,8);
  assert.equal(later.observations?.cuff?.[0].text,before.nibp+" mmHg");
  assert.equal(before.observations?.cuff?.length,1);
  assert.equal(patient.observations, undefined);
});

test("Unranked dispatch, chart and initial handoff withhold conclusions in every lab case", () => {
  const menu = html(createElement(SimLabMenu, {back:noop, launch:noop}));
  assert.equal(menu.match(/Take call/g)?.length, SIM_LAB.length);
  assert.ok(SIM_LAB.length >= 5);
  for (const c of SIM_LAB) {
    const p = createSimPatient(c.id,5);
    assert.ok(menu.includes(escaped(c.title)));
    assert.ok(!menu.includes(escaped(c.diagnosis)));
    const renderChart = (patient: typeof p) => html(createElement(SimLabAssessment, {p:patient,close:noop,finish:noop}));
    const initial = renderChart(p);
    assert.ok(initial.includes("Review incomplete case"));
    assert.ok(!initial.includes("Start handoff"));
    assert.ok(initial.includes("Guided hint"));
    assert.ok(!initial.includes(escaped(c.mission)));
    const assessed = act(p,"assess");
    const chart = renderChart(assessed);
    assert.ok(chart.includes(escaped(c.mission)));
    for (const f of simFindings(assessed)) assert.ok(chart.includes(escaped(f.text)), f.label);
    const pending = html(createElement(SimLabReview,{p:assessed,back:noop,retry:noop}, "Archived tracing"));
    assert.ok(pending.includes("Archived tracing"));
    assert.ok(pending.includes(escaped(c.question)));
    for (const option of c.choices) assert.ok(pending.includes(escaped(option)));
    assert.ok(pending.includes("Give report") && pending.includes("Incomplete attempt"));
    for (const before of [menu, initial, chart, pending]) {
      assert.ok(!before.includes(escaped(c.why)));
      assert.ok(!before.includes(escaped(c.sbar.r)));
      assert.ok(!before.includes(escaped(c.reasons[c.answer])));
    }
  }
});

test("Chart records actual pacing selection and withholds handoff during charging", () => {
  const p = act(act(createSimPatient(SIM_LAB[0].id,5),"assess"),"connect");
  const paced = act(act(p,"pace"),"current",100);
  const render = (patient:typeof p) => html(createElement(SimLabAssessment,{p:patient,close:noop,finish:noop}));
  assert.ok(render(advance(paced,4)).includes("100 mA"));
  const charging = render(act(p,"charge"));
  assert.ok(charging.includes("pending intervention"));
  assert.ok(!charging.includes("Review incomplete case") && !charging.includes("Start handoff"));
  const after = act(act(act(advance(paced,4), "assess"), "pulse"), "bp");
  assert.ok(!render(after).includes("Start handoff"));
  const complete = render(advance(after,13));
  assert.ok(complete.includes("Start handoff"));
  assert.ok(!complete.includes("Review incomplete case"));
});
