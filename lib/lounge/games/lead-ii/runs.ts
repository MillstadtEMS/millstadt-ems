import { CALLS, createPatient, debrief, type Patient } from "./patient";
import { createRng } from "./quiz/rng";

export type RunMode = "guided" | "call" | "shift";
export type Run = { mode:RunMode; patient:Patient; cleared:number; points:number; elapsed:number };
export type History = {
  bestCall:number; bestShift:number; longestShift:number; streak:number; bestStreak:number;
  won:number; guided:boolean; last?:string;
};
export const blank: History = {
  bestCall:0, bestShift:0, longestShift:0, streak:0, bestStreak:0, won:0, guided:false,
};

export function readHistory(raw:string|null): History {
  try {
    const item = JSON.parse(raw || "{}");
    for (const [k,v] of Object.entries(blank)) {
      if (typeof v === "number" ? !Number.isSafeInteger(item[k]) || item[k] < 0 : typeof item[k] !== typeof v) return blank;
    }
    return item;
  } catch { return blank; }
}

const ranks = [
  { name:"Bronze", wins:0, metal:"#eda978" },
  { name:"Silver", wins:5, metal:"#d2e5f1" },
  { name:"Gold", wins:15, metal:"#ffd363" },
  { name:"Platinum", wins:40, metal:"#84f7e0" },
];

export function progress(won:number) {
  const tier = ranks.reduce((last, r, i) => won >= r.wins ? i : last, 0);
  const current = ranks[tier];
  const next = ranks[tier+1];
  return { current, tier, next, remaining: next ? next.wins - won : 0 };
}

export function rank(won:number) {
  return progress(won).current.name;
}

export function dispatch(mode: RunMode, seed: number, id?:string, last?:string, previous?:Run): Run {
  const cleared = previous?.cleared ?? 0;
  const tier = cleared < 2 ? 1 : cleared < 5 ? 2 : 3;
  const pool = CALLS.filter(c => c.id !== last && (mode !== "shift" || c.difficulty === tier));
  const next = mode === "guided" ? "01" : id ?? pool[createRng(seed).nextInt(pool.length)].id;
  return { mode, patient:createPatient(seed,next), cleared, points:previous?.points ?? 0, elapsed:previous?.elapsed ?? 0 };
}

export function completeRun(run:Run, p:Patient, history:History) {
  if (p.simLab || !p.scenario || p.outcome === "playing" || run.patient.seed !== p.seed || run.patient.caseId !== p.caseId) {
    throw new Error("No matching finished call");
  }
  const { mode } = run;
  const won = p.outcome === "won";
  const score = debrief(p).score;
  const points = run.points + (won ? score : 0);
  const cleared = run.cleared + Number(won);
  const elapsed = run.elapsed + p.time;
  const next = { ...history };
  const summary = {
    durationMs:Math.round(elapsed * 1000), difficulty:p.scenario.difficulty, won,
    level: mode, score: mode === "shift" ? points : score, calls: mode === "shift" ? cleared : 1,
  };
  if (mode === "guided") next.guided ||= won;
  else {
    next.last = p.caseId;
    next.won += Number(won);
    next.streak = won ? history.streak+1 : 0;
    next.bestStreak = Math.max(next.streak, history.bestStreak);
    if (mode === "call") next.bestCall = Math.max(history.bestCall,score);
    else {
      next.bestShift = Math.max(history.bestShift,points);
      next.longestShift = Math.max(history.longestShift,cleared);
    }
  }
  return {
    completed:{ ...run, patient:p, points, cleared, elapsed },
    history:next,
    // Post one summary only when a competitive mode ends.
    submission:mode === "guided" || (mode === "shift" && won) ? null : summary,
  };
}
