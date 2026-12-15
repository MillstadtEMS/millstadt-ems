import { RHYTHM_CATALOG } from '../ecg/rhythmCatalog';
import type { RhythmId } from '../ecg/types';
import { rhythmsForLevel, tierForRhythm, type LevelId } from '../levels/levelRhythms';
import { scoreCorrect, scoreWrong, MAX_WRONGS_PER_QUESTION } from '../scoring/scoringRules';
import { generateAnswerChoices } from './answerChoices';
import { createRng, shuffle } from './rng';

export const ROUND_SECONDS = { beginner: 120, intermediate: 90, expert: 90 } as const;

function draw(level: LevelId, seed: number, bag: RhythmId[], previous?: RhythmId) {
  const rng = createRng(seed);
  const pool = rhythmsForLevel(level);
  const deck = bag.length ? bag : shuffle(pool, rng);
  if (deck[0] === previous) [deck[0], deck[1]] = [deck[1], deck[0]];
  const current = deck[0];

  // Avoid asking players to infer pulse, hemodynamic stability or other
  // non-strip diagnoses. Complete block also shows AV dissociation.
  const choices = generateAnswerChoices({
    correctRhythmId: current,
    rhythmCatalog: RHYTHM_CATALOG.filter(({ id }) => pool.includes(id) &&
      !(id === 'av-block.dissociation' && current === 'av-block.third-degree') &&
      !(id === 'av-block.third-degree' && current === 'av-block.dissociation')),
    quizMode: 'live',
    difficultyMode: tierForRhythm(current) ?? level,
    maxChoices: 4,
    seed: rng.nextInt(0x7fffffff),
  }).choices;

  return {
    current, choices, bag: deck.slice(1), seed: rng.nextInt(0x7fffffff),
    locked: [] as RhythmId[], advanceAt: 0, feedback: '',
  };
}

export function startRound(level: LevelId, seed: number) {
  return {
    ...draw(level, seed, []),
    level, secondsLeft: Number(ROUND_SECONDS[level]), questionAt: 0,
    correct: 0, wrong: 0, score: 0, streak: 0, bestStreak: 0, missed: [] as RhythmId[],
  };
}

export type Round = ReturnType<typeof startRound>;

// All times are active play milliseconds. Pausing freezes both the round
// and the recognition bonus, including between-question feedback.
export function tickRound(round: Round, ms: number): Round {
  if (!round.secondsLeft) return round;
  const secondsLeft = Math.max(0, ROUND_SECONDS[round.level] - Math.floor(ms / 1000));
  if (secondsLeft && round.advanceAt && ms >= round.advanceAt) {
    return {
      ...round, secondsLeft, questionAt: ms,
      ...draw(round.level, round.seed, round.bag, round.current),
    };
  }
  return secondsLeft === round.secondsLeft ? round : { ...round, secondsLeft };
}

export function selectAnswer(round: Round, ms: number, picked: RhythmId): Round {
  if (!round.secondsLeft || ms >= ROUND_SECONDS[round.level] * 1000 ||
      round.advanceAt || round.locked.includes(picked) ||
      !round.choices.some(option => option.rhythmId === picked)) return round;
  if (round.current === picked) {
    const { total } = scoreCorrect(picked, {
      timeToAnswerSec: (ms - round.questionAt) / 1000,
      currentStreak: round.streak,
      wrongAttemptsOnThisQuestion: round.locked.length,
    });
    const streak = round.streak + 1;
    return {
      ...round, correct: round.correct + 1, streak, bestStreak: Math.max(streak, round.bestStreak),
      score: round.score + total, advanceAt: ms + 800, feedback: 'Correct  +' + total,
    };
  }
  const locked = [...round.locked, picked];
  const advanceAt = locked.length >= MAX_WRONGS_PER_QUESTION ? ms + 900 : 0;
  return {
    ...round, locked, advanceAt, streak: 0, wrong: round.wrong + 1,
    score: Math.max(0, round.score + scoreWrong(round.locked.length)),
    missed: round.missed.includes(round.current) ? round.missed : [...round.missed, round.current],
    feedback: advanceAt ? 'Out of attempts' : 'Try again · ' + locked.length + ' missed',
  };
}

// Preserve the existing lounge scoreboard contract. No trace, seed,
// rhythm, player name or answer history belongs in the request.
export function quizSummary({ level, correct, wrong, score }: Round) {
  return { level, score, questionsAnswered: correct + wrong, correct, wrong, durationMs: ROUND_SECONDS[level] * 1000 };
}
