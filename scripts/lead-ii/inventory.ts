import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import { drills } from "@/lib/lounge/games/lead-ii/advanced";
import { CASES } from "@/lib/lounge/games/lead-ii/clinical";
import { BASICS_CONCEPT_BY_ID } from "@/lib/lounge/games/lead-ii/ecg/basics";
import { listLiveMonitorRhythms } from "@/lib/lounge/games/lead-ii/ecg/rhythmSelectors";

// Each key is the index letter and the 1-based position under that heading.
// Captured 2026-12-14 from the linked bullets before Advanced Reading. Preserve
// repeated destinations and nested anchors (O01). No network use in CI.
const indexDigest = "7b9af1fd00d847fc65343ca66ca999043fe0af7acd8c48fcd3c98b88e6d78c8d";
const register = readFileSync("docs/LEAD_II_AZ.md", "utf8");
const rows = register.split("\n").filter(line => /^\| [A-Z]\d\d/.test(line)).map(line => {
  const cells = line.slice(1, -1).split("|").map(cell => cell.trim());
  assert.equal(cells.length, 9, line);
  const [keys, topic, kind, adult, evidence, support, games, tests, review] = cells;
  const link = topic.match(/^\[([^\]]+)\]\((https:\/\/litfl\.com\/[^)]+)\)$/);
  assert.ok(link, topic);
  return { keys: keys.split(" "), name: link[1], url: link[2], kind, adult, evidence, support, games, tests, review };
});

test("A–Z register reconciles every position and original destination, preserving aliases and shared pages", () => {
  assert.equal(rows.length, 144);
  assert.equal(new Set(rows.map(row => row.name)).size, rows.length);
  const entries = rows.flatMap(({ keys, url }) => keys.map(key => ({ key, url })));
  assert.equal(entries.length, 170);
  assert.equal(new Set(entries.map(row => row.key)).size, entries.length);
  assert.equal(new Set(entries.map(row => row.url)).size, 120);
  const snapshot = entries.map(({ key, url }) => key + " " + url).sort().join("\n");
  assert.equal(createHash("sha256").update(snapshot).digest("hex"), indexDigest);
  for (const group of ["Practice", "Explore", "Partial", "Defer", "Exclude"]) {
    const items = rows.filter(row => row.support === group);
    const count = items.flatMap(row => row.keys).length;
    assert.ok(items.length && register.includes(`| ${group} | ${items.length} | ${count} |`), group);
  }
});

const references = (input: string) => Array.from(input.matchAll(/`([A-Z]):([\w.-]+)`/g), match => match[1] + ":" + match[2]);

test("A–Z entries state the required evidence, clinical review gate, game scope and matching suite", () => {
  for (const { keys, name, kind, adult, evidence, support, games, tests, review } of rows) {
    assert.match(kind, /^(Rhythm|Pattern|Mimic|Syndrome|State|Mechanism|Concept|Skill|Population)$/, name);
    assert.ok(evidence.length > 35, name);
    assert.match(support, /^(Practice|Explore|Partial|Defer|Exclude)$/, name);
    const excluded = ["K01", "P04"].includes(keys[0]);
    assert.equal(support === "Exclude", excluded, name);
    assert.equal(adult, excluded ? "No" : "Yes", name);
    assert.equal(review, excluded ? "Excluded" : "Pending", name);
    if (excluded || support === "Defer") {
      assert.equal(games, "—", name);
      assert.equal(tests, "—", name);
      continue;
    }
    const ids = references(games);
    assert.ok(ids.length, name);
    assert.equal(ids.map(id => "`" + id + "`").join(" "), games, name);
    const suites = Array.from(new Set(ids.map(id => id[0]))).sort().join(" ");
    assert.equal(tests, suites, name);
    if (support === "Explore") assert.equal(tests, "M", name);
    if (support === "Practice") assert.notEqual(tests, "M", name);
  }
});

test("A–Z and non-indexed arrest references cover the whole monitor, Lab and adult call registers", () => {
  const all = new Set(references(register));
  const game = (key: string) => new Set([...all].filter(id => id.startsWith(key + ":")).map(id => id.slice(2)));
  assert.deepEqual(game("M"), new Set(listLiveMonitorRhythms().map(item => item.id)));
  assert.deepEqual(game("L"), new Set(drills.map(item => item.id)));
  assert.deepEqual(game("K"), new Set(CASES.map(item => item.id)));
  const concepts = new Set<string>(BASICS_CONCEPT_BY_ID.keys());
  for (const id of game("B")) assert.ok(concepts.has("basics." + id), id);
  assert.deepEqual(new Set([...all].map(id => id[0])), new Set("MBLKRCDFXV"));
  assert.deepEqual(game("R"), new Set(["Beat", "Calipers", "Missing"]));
  assert.deepEqual(game("C"), new Set(["Irregular", "Narrow", "Wide", "Polymorphic", "EP", "Cycle", "Conduction", "Return"]));
  assert.deepEqual(game("D"), new Set(["Twelve", "Repair", "Toxicology"]));
  assert.deepEqual(game("V"), new Set(["Territory"]));
  assert.deepEqual(game("F"), new Set(["Pulse", "Pacer", "Shift"]));
});

test("A shared LITFL article does not collapse clinically distinct questions into one answer", () => {
  function topic(key: string) {
    const row = rows.find(({ keys }) => keys.includes(key));
    assert.ok(row, key);
    return row;
  }
  for (const family of [
    ["A19", "S09", "S23"], // AVNRT, sinus node reentry, SVT umbrella
    ["A20", "P11", "W02"], // AVRT, pre-excitation pattern, WPW syndrome
    ["L09", "S14", "T05"], // left main anatomy, aVR finding, multivessel anatomy
    ["P08", "T02"],        // polymorphic VT and the long QT subset
    ["S07", "S10"],        // sinus node dysfunction and a pause on a strip
    ["E03", "P05"],        // electrical alternans and tamponade physiology
    ["B03", "C01"],        // two different exposures
  ]) {
    const targets = family.map(topic);
    assert.equal(new Set(targets.map(row => row.url)).size, 1);
    assert.equal(new Set(targets).size, family.length);
  }
  assert.equal(topic("A10"), topic("P12")); // PAC synonyms
  assert.equal(topic("A04"), topic("Y01")); // apical HCM
  assert.equal(topic("L08"), topic("S01")); // same LBBB assessment
  assert.equal(topic("B01"), topic("F01"));
  assert.equal(topic("B01"), topic("V07"));
});

import { matchTopic, practiceLinks, topics } from "@/lib/lounge/games/lead-ii/topics";

test("Every study card agrees with the register, routes only to practice and omits scored call references", () => {
  assert.equal(topics.length, rows.length);
  assert.equal(new Set(topics.map(t => t.prompt)).size, topics.length);
  assert.equal(new Set(topics.map(t => t.keys)).size, topics.length);
  assert.doesNotMatch(JSON.stringify(topics), /K:\d\d|caseId|\/api\/|leaderboard/);
  for (const t of topics) {
    const row = rows.find(r => r.keys.join(" ") === t.keys);
    assert.ok(row, t.keys);
    assert.equal(t.title,row.name);
    assert.equal(t.status,row.support);
    assert.equal(t.kind,row.kind);
    assert.equal(t.evidence,row.evidence);
    assert.equal("https://litfl.com/"+t.article+"/",row.url);
    assert.match(t.prompt,/\?$/);
    assert.ok(t.alias.length && matchTopic(t,t.alias));
    for (const key of row.keys) assert.ok(matchTopic(t,key));
    const refs = references(row.games);
    assert.deepEqual(t.examples,refs.filter(r=>r.startsWith("M:")).map(r=>r.slice(2)),t.title);
    const links = refs.filter(r=>!["M","K"].includes(r[0])).map(r=>["B","L","X"].includes(r[0])?r[0]:r);
    assert.deepEqual(t.practice,[...new Set(links)],t.title);
    for (const route of t.practice) {
      const [station,name] = practiceLinks[route];
      assert.ok(name && ["Axis","basics","lab","Measurement","Conference","DiagnosticDesk","FieldRounds","Vessels"].includes(station));
    }
    if (["Defer","Exclude"].includes(t.status)) assert.equal(t.practice.length+t.examples.length,0);
  }
});

test("Vessel search includes regional patterns, preserves strip links and limits claims about anatomy", () => {
  assert.deepEqual(practiceLinks["V:Territory"], ["Vessels", "Guess the Vessel"]);
  const linked = topics.filter(t => matchTopic(t,"Guess the Vessel"));
  assert.deepEqual(linked.map(t => t.keys.split(" ")[0]),
    ["A03","D02","L01","L09","M04","P06","P10","R07","S13","S14","S16","S17","T05"]);
  assert.deepEqual(linked.filter(t => t.status === "Partial").map(t => t.keys), ["L09","M04","P06","T05"]);
  assert.equal(linked.find(t => t.keys === "S14")?.status, "Practice");
  assert.deepEqual(linked.find(t => t.keys.includes("A03"))?.examples,
    ["ischemia.anterior-stemi","ischemia.anterolateral-stemi","ischemia.septal-stemi"]);
});

test("Search accepts alternate names, accents, British spelling and alternate index codes", () => {
  for (const [search,key] of [["Yamaguchi","A04"],["Y01","A04"],["Lenegre","L13"],["hyperkalaemia","H03"],
    ["2:1","A16"],["Mobitz 2","A15"],["WPW","W02"],["Belhassen","B01"],["blocked PAC","A10"],
    ["tachycardia atrial multifocal","M03"],["RBBB","R05"],["SAH","S22"],["PJC","J03"]]) {
    const found = topics.filter(t=>matchTopic(t,search));
    assert.ok(found.some(t=>t.keys.startsWith(key)),search);
  }
  assert.equal(topics.filter(t=>matchTopic(t,"")).length,144);
  assert.equal(topics.filter(t=>matchTopic(t,"No such ECG")).length,0);
});

import { createRequire } from "node:module";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

test("Guide opens with all topics, a visible question, no unrevealed evidence or ranked links", () => {
  const load = createRequire(import.meta.url);
  const old = load.extensions[".css"];
  try {
    load.extensions[".css"] = (module) => { module.exports = {}; };
    const { default: Guide } = load("../../components/lounge/games/lead-ii/TopicGuide.tsx") as
      typeof import("../../components/lounge/games/lead-ii/TopicGuide");
    const unexpected = () => assert.fail("Reading must not start an activity");
    const markup = renderToStaticMarkup(createElement(Guide,{study:unexpected,practice:unexpected,back:unexpected}));
    assert.match(markup,/144 of 144 topics/);
    assert.match(markup,/aria-label="Search ECG topics"/);
    assert.match(markup,/aria-label="Study filter"/);
    assert.match(markup,/aria-label="Topic family"/);
    assert.match(markup,/aria-expanded="false" aria-controls="evidence"/);
    assert.ok(markup.includes(topics[0].prompt));
    const stations = [...new Set(topics[0].practice.map(code => practiceLinks[code][0]))];
    assert.ok(stations.length > 0);
    assert.deepEqual(Array.from(markup.matchAll(/data-practice-station="([^"]+)"/g), match => match[1]), stations);
    assert.ok(!markup.includes(topics[0].evidence));
    assert.doesNotMatch(markup,/\/api\/|leaderboard|Call [0-9]|data-answer=|data-rhythm=/);
  } finally {
    if (old) load.extensions[".css"] = old;
    else delete load.extensions[".css"];
  }
});
