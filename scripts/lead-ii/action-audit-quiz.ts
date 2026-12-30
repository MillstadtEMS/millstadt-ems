/**
 * Replay production timed-quiz controls in memory. No browser, storage,
 * player identity or leaderboard. Run after two 1M patient action shards:
 *   node --import tsx scripts/lead-ii/action-audit-quiz.ts 24000000 1139039
 *   node --import tsx scripts/lead-ii/action-audit-quiz.ts 24000000 280618
 *
 * Draw real snapshots once, then branch from them repeatedly so a particular
 * choice can be checked at hundreds of different instants. Duplicate, locked,
 * feedback and timeout probes are deliberately excluded from the count.
 */
import { createRng } from "@/lib/lounge/games/lead-ii/quiz/rng";
import { startRound, selectAnswer, tickRound, ROUND_SECONDS, quizSummary, type Round } from "@/lib/lounge/games/lead-ii/quiz/round";
import { scoreCorrect, scoreWrong, MAX_WRONGS_PER_QUESTION } from "@/lib/lounge/games/lead-ii/scoring/scoringRules";
import { rhythmsForLevel } from "@/lib/lounge/games/lead-ii/levels/levelRhythms";

const target = Number(process.argv[2] ?? "100000");
const seed = Number(process.argv[3] ?? "1139039");
if (!Number.isSafeInteger(target) || target < 1 || !Number.isInteger(seed) || seed < 1 || seed > 0xffffffff)
  throw Error("Expected a positive action count and a nonzero uint32 seed");
const rng = createRng(seed);
const levels = ["beginner","intermediate","expert"] as const;
const byLevel = {beginner:0,intermediate:0,expert:0};
const rhythms = new Set<string>();
const slots = [0,0,0,0];
const started = performance.now();
const snapshots: Round[] = [];
const roundCount = 96;
for (const level of levels) {
  const pool = rhythmsForLevel(level);
  const drawn = new Set<string>();
  for (let i=0; i<roundCount; i++) {
    let r = startRound(level,rng.nextInt(0x7fffffff));
    for (let question=0; question<pool.length && r.secondsLeft; question++) {
      if (!pool.includes(r.current) || r.choices.length!==4 ||
          new Set(r.choices.map(c=>c.rhythmId)).size!==4 ||
          !r.choices.some(c=>c.rhythmId===r.current)) throw Error("invalid deck");
      drawn.add(r.current);
      snapshots.push(r);
      // Vary inherited score, streak, current clock and past errors.
      const chosen = rng.nextInt(4);
      const ids = r.choices.filter(c=>c.rhythmId!==r.current);
      for (let j=0; j<chosen; j++) {
        r = selectAnswer(r,r.questionAt+80*(j+1),ids[j].rhythmId);
      }
      if (!r.advanceAt) r=selectAnswer(r,r.questionAt+400,r.current);
      if (!r.advanceAt) throw Error("missing feedback");
      r=tickRound(r,r.advanceAt+rng.nextInt(800));
    }
  }
  if (drawn.size!==pool.length) throw Error("incomplete level");
}
let accepted=0, correct=0, wrong=0, retries=0, exhausted=0, duplicateChecks=0, cutoffChecks=0;
let feedbackChecks=0, branches=0, finalMillisecond=0, next=1_000_000;
while (accepted < target) {
  const index = rng.nextInt(snapshots.length);
  const first = snapshots[index];
  const deadline = ROUND_SECONDS[first.level]*1000;
  let t = branches%19 === 0 ? deadline-1 :
    first.questionAt+rng.nextInt(Math.min(deadline-first.questionAt,branches%5 ? 6500 : deadline));
  let r=tickRound(first,t);
  branches++;
  rhythms.add(r.current);
  while (!r.advanceAt && accepted < target) {
    t=Math.min(deadline-1,t+(r.locked.length?rng.nextInt(400):0));
    let slot = rng.nextInt(4);
    while (r.locked.includes(r.choices[slot].rhythmId)) slot = (slot+1)%4;
    const chosen = r.choices[slot].rhythmId;
    const success = chosen===r.current;
    const locked = r.locked.length;
    const beforeCorrect=r.correct, beforeWrong=r.wrong, beforeScore=r.score, beforeStreak=r.streak;
    const attempt = selectAnswer(r,t,chosen);
    function fail(reason:string):never {
      throw Error(JSON.stringify({reason,seed,index,branches,accepted,level:r.level,t,slot,chosen,target:r.current}));
    }
    if (attempt===r || r.correct!==beforeCorrect || r.wrong!==beforeWrong || r.score!==beforeScore ||
        r.streak!==beforeStreak || r.locked.length!==locked) fail("lost input or mutated snapshot");
    if (!Number.isSafeInteger(attempt.score) || attempt.score<0 || !attempt.feedback ||
        attempt.current!==r.current || attempt.correct+attempt.wrong!==r.correct+r.wrong+1) fail("result");
    if (success) {
      const points = scoreCorrect(chosen,{timeToAnswerSec:(t-r.questionAt)/1000,
        currentStreak:beforeStreak,wrongAttemptsOnThisQuestion:locked}).total;
      if (attempt.correct!==beforeCorrect+1 || attempt.streak!==beforeStreak+1 ||
          attempt.bestStreak!==Math.max(attempt.streak,r.bestStreak) || attempt.score!==beforeScore+points ||
          attempt.advanceAt!==t+800) fail("correct answer");
      correct++;
    } else {
      if (attempt.wrong!==beforeWrong+1 || attempt.streak || attempt.score!==Math.max(0,beforeScore+scoreWrong(locked)) ||
          attempt.locked.length!==locked+1 || !attempt.locked.includes(chosen) ||
          !attempt.missed.includes(r.current) || attempt.missed.length!==attempt.review.length ||
          attempt.advanceAt!==(locked+1===MAX_WRONGS_PER_QUESTION ? t+900 : 0)) fail("miss");
      if (attempt.advanceAt) exhausted++;
      wrong++;
    }
    if (selectAnswer(attempt,t,chosen)!==attempt) fail("duplicate accepted");
    duplicateChecks++;
    if (attempt.advanceAt) {
      if (selectAnswer(attempt,t,r.choices[(slot+1)%4].rhythmId)!==attempt) fail("feedback accepted");
      feedbackChecks++;
    }
    if (selectAnswer(r,deadline,chosen)!==r) fail("expired press accepted");
    cutoffChecks++;
    if (t===deadline-1) finalMillisecond++;
    if (locked) retries++;
    slots[slot]++;
    byLevel[r.level]++;
    accepted++;
    r=attempt;
    if (accepted>=next) {
      const summary=quizSummary(tickRound(r,deadline));
      if (summary.questionsAnswered!==r.correct+r.wrong || summary.score!==r.score) fail("summary");
      console.log(JSON.stringify({seed,accepted,correct,wrong,retries,seconds:Math.round((performance.now()-started)/1000)}));
      next+=1_000_000;
    }
  }
}
if (correct+wrong!==target || slots.reduce((a,b)=>a+b)!==target ||
    byLevel.beginner+byLevel.intermediate+byLevel.expert!==target) throw Error("count mismatch");
console.log(JSON.stringify({seed,target,accepted,correct,wrong,retries,exhausted,
  snapshots:snapshots.length,branches,byLevel,slots,rhythms:rhythms.size,finalMillisecond,
  duplicateChecks,feedbackChecks,cutoffChecks,seconds:(performance.now()-started)/1000}));
