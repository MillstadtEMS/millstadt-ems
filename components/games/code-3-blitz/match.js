import { createGame, snap, step, advance } from './sim.js';

// A single fixed-step driver runs on the couch or on the LAN host. Keep picks
// out of all snapshots. Only the server knows both calls before the snap.
export const tick = 1 / 60;
function frame(s) {
  return {
    ...s,
    hit: s.hit && { ...s.hit },
    end: s.end && { ...s.end },
    ball: { ...s.ball },
    players: s.players.map((p) => ({ ...p })),
    controls: [...s.controls],
    score: [...s.score],
    flight: s.flight && { ...s.flight },
  };
}
export class Match {
  constructor(seats, seed = Math.random() * 4294967295, drive = null, level = 'pro') {
    this.drive = drive;
    this.s = createGame(seats, seed >>> 0, drive ? 100 - drive.yards : 20);
    // Only the solo setup opts into Rookie. LAN, shared screens and Tower
    // Rush keep their original rules, even when a remote player disconnects.
    if (level === 'rookie' && !drive && seats.length === 1) this.s.rookie = true;
    if (drive) this.s.target = 100;
    this.round = 0;
    this.runningClock = false;
    this.pick();
  }
  pick() {
    this.round++;
    this.stage = 'pick';
    this.time = 0;
    this.tape = [];
    this.picks = [null, null];
    this.callers = [0, 1].map((team) => {
      const n = this.s.seats.map((t, i) => (t === team ? i : -1)).filter((i) => i >= 0);
      return n[(this.round - 1) % n.length] ?? -1;
    });
    for (let i = 0; i < 2; i++) if (this.callers[i] < 0) this.auto(i);
  }
  auto(t) {
    if (this.drive && t === 1) {
      this.picks[t] = this.drive.calls[this.s.down - 1];
      return;
    }
    const offense = t === this.s.off;
    const list =
      offense && this.s.down >= 3 && this.s.target - this.s.los > 18 ? [0, 0, 1, 4] : [0, 1, 2, 3, 4, 5];
    this.picks[t] = list[Math.floor(Math.random() * list.length)];
  }
  choose(seat, n, round) {
    const t = this.callers.indexOf(seat);
    if (
      seat < 0 ||
      t < 0 ||
      this.stage !== 'pick' ||
      this.round !== round ||
      this.picks[t] !== null ||
      !Number.isInteger(n) ||
      n < 0 ||
      n >= 6
    )
      return false;
    this.picks[t] = n;
    return true;
  }
  skip() {
    if (this.stage === 'replay' || this.stage === 'dead') this.next();
  }
  next() {
    if (this.drive && (this.s.down === 4 || ['touchdown', 'pick', 'safety'].includes(this.s.end.kind))) {
      this.stage = 'final';
      this.s.phase = 'final';
      this.time = 0;
      return;
    }
    const q = this.s.quarter;
    advance(this.s);
    this.time = 0;
    if (this.s.phase === 'final') this.stage = 'final';
    else if (q !== this.s.quarter) {
      this.stage = 'break';
      this.runningClock = false;
    } else this.pick();
  }
  update(inputs) {
    const s = this.s;
    this.time += tick;
    // Keep arcade quarters close to real time. Never let the last second
    // expire while the player is looking at a menu or watching a replay.
    const studying = s.rookie && this.stage === 'pick';
    if (this.runningClock && !studying && this.stage !== 'live' && this.stage !== 'final' && s.clock > 1) {
      s.clock = Math.max(1, s.clock - tick);
    }
    switch (this.stage) {
      case 'pick':
        if (!this.drive && !s.rookie && this.time >= 20)
          this.picks.forEach((p, i) => {
            if (p === null) this.auto(i);
          });
        if (this.picks.every((p) => p !== null)) {
          this.stage = 'set';
          this.time = 0;
        }
        break;
      case 'set':
        if (this.time >= 0.9) {
          snap(s, this.picks[s.off], this.picks[1 - s.off]);
          this.runningClock = !this.drive;
          this.stage = 'live';
          this.time = 0;
        }
        break;
      case 'live':
        step(s, inputs, tick);
        this.tape.push(frame(s));
        if (this.tape.length > 92) this.tape.shift();
        if (s.phase === 'dead') {
          this.stage = 'dead';
          this.time = 0;
        }
        break;
      case 'dead':
        if (this.time > 0.96) {
          const highlight =
            (!this.drive && this.round === 1) ||
            s.hit?.big ||
            s.end.y >= s.target ||
            ['pick', 'touchdown', 'safety', 'sack'].includes(s.end.kind) ||
            (s.caught && s.streak >= 2);
          if (highlight && this.tape.length > 16) {
            this.stage = 'replay';
            this.time = 0;
          } else this.next();
        }
        break;
      case 'replay':
        if (this.time > this.tape.length * tick * 2.5 + 0.28) this.next();
        break;
      case 'break':
        if (this.time > 2) this.pick();
    }
  }
  state() {
    const { stage, round, callers, s, time } = this;
    const state =
      stage === 'replay' ? this.tape[Math.min(this.tape.length - 1, Math.floor((time * 0.4) / tick))] : s;
    return {
      stage,
      round,
      callers,
      s: stage === 'replay' ? { ...state, clock: s.clock, score: s.score } : state,
      locked: this.picks.map((p) => p !== null),
      result: s.result,
      seconds: Math.max(0, Math.ceil(20 - time)),
    };
  }
}
