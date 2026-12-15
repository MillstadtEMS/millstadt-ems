import test from "node:test";
import assert from "node:assert/strict";
import { NextRequest } from "next/server";
import { readFileSync } from "node:fs";
import { publicNames, publicResult, decodeBoard, placeResult, type PublicEntry } from "@/lib/lounge/games/lead-ii/scoring/publicBoard";
import { postBest, type BoardStore } from "@/lib/lounge/games/lead-ii/scoring/publicStore";
import { GET, POST } from "@/app/api/games/lead-ii/leaderboard/route";

const alias = publicNames[0];
const summary = { level:"call", score:81, won:true, calls:1, durationMs:23000, difficulty:2 };
const good = publicResult({alias, summary})!;
test("only exact approved nicknames pass, including when reading saved public rows", () => {
  assert.equal(new Set(publicNames).size,publicNames.length);
  for (const name of publicNames) {
    assert.ok(publicResult({alias:name,summary}));
    assert.ok(decodeBoard([{name:name+"-000012",score:80}],"call"));
  }
  for (const name of ["", "Admin", "EMS Chief", "Jane Doe", "💩", "<svg>", "F.U.C.K", "аmber Beacon",
    alias+" ", alias+"\n", alias+"\u200b", alias+"-123456", alias.toUpperCase(), null, 87, {}, ["River Otter"]]) {
    assert.equal(publicResult({alias:name,summary}),null);
    assert.throws(()=>decodeBoard([{name:typeof name === "string" ? name+"-000012" : name,score:80}],"call"));
  }
  assert.throws(()=>decodeBoard([{name:alias+"-111111",score:9,player:{id:"test"}}],"call"));
});
test("no personal fields, unfinished shifts, zero totals, failed calls or impossible quiz scores on public boards", () => {
  assert.equal(publicResult({alias,summary,id:"abc"}),null);
  for (const s of [{...summary,won:false},{...summary,score:0},{...summary,level:"free"},
    {...summary,score:101},{...summary,playerName:"name"},{...summary,level:"shift"},
    {...summary,level:"shift",won:false,calls:0,score:0}]) {
    assert.equal(publicResult({alias,summary:s}),null);
  }
  assert.ok(publicResult({alias,summary:{...summary,level:"shift",won:false,calls:2}}));
  for (const level of ["beginner","intermediate","expert"]) {
    const quiz={level,score:10,correct:1,wrong:2,questionsAnswered:3,durationMs:level==="beginner"?120000:90000};
    assert.ok(publicResult({alias,summary:quiz}));
    assert.equal(publicResult({alias,summary:{...quiz,score:2000}}),null);
  }
});
test("guest board keeps a single personal best per slot, preserves ties, and lists only 25", () => {
  let rows:PublicEntry[]=[];
  for(let i=1;i<=30;i++) rows=placeResult(rows,{...good,score:i},String(i).padStart(6,"0")).scores;
  assert.equal(rows.length,25);
  assert.deepEqual(rows.map(r=>r.score),Array.from({length:25},(_,i)=>30-i));
  assert.equal(placeResult(rows,{...good,score:4},"000030").best,30);
  assert.equal(placeResult(rows,{...good,score:6},"000077").rank,null);
  const next=placeResult(rows,{...good,score:30},"000021");
  assert.equal(next.rank,2);
  assert.equal(next.scores.length,25);
  assert.equal(next.scores.filter(r=>r.name.endsWith("-000021")).length,1);
});
test("competing public posts retry with the new rankings, and lower repeats cause no writes",async () => {
  let rows:PublicEntry[]=[];
  let count=0;
  const store:BoardStore={
    async read(){return {scores:rows,version:String(count)};},
    async write(_,updated,version) {
      assert.equal(version,String(count));
      count++;
      if (count===1) { rows=[{name:"North Star-555555",score:96}]; return false; }
      rows=updated;
      return true;
    },
  };
  const response=await postBest(store,good,"111111");
  assert.equal(response?.rank,2);
  assert.equal(response?.scores.length,2);
  assert.equal((await postBest(store,{...good,score:75},"111111"))?.best,81);
  assert.equal(count,2);
  assert.equal(await postBest({...store,async write(){return false;}},good,"222222"),null);
});
test("public endpoints reject untrusted, malformed or oversized requests before storage", async () => {
  const url="https://example.test/api/games/lead-ii/leaderboard";
  const post=(value:unknown, origin="https://example.test",mime="application/json")=>POST(new NextRequest(url,
    {method:"POST",headers:{origin,"content-type":mime},body:JSON.stringify(value)}));
  assert.equal((await post({alias:"Not allowed",summary})).status,400);
  assert.equal((await post({alias,summary},"https://other.test")).status,403);
  assert.equal((await post({alias,summary},undefined,"text/plain")).status,415);
  assert.equal((await post("a".repeat(1025))).status,413);
  assert.equal((await GET(new NextRequest(url+"?level=unknown"))).status,400);
  const code=readFileSync("app/api/games/lead-ii/leaderboard/route.ts","utf8");
  assert.doesNotMatch(code,/currentEmployee|employee_id|lounge_game_scores|recordScore|topScores/);
  assert.ok(code.includes("checkRateLimit(req"));
});

test("both public games remain reachable from the Games tab", () => {
  const page = readFileSync("app/games/page.tsx","utf8");
  assert.match(page,/href="\/games\/lead-ii"/);
  assert.match(page,/href="\/games\/medic-munch"/);
});
