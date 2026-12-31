import { Race } from './race.js';
import { dt, clip, assist, length } from './ride.js';

export const events = [
  ['Circuit race', '2 laps · 4 riders', 'Start race'],
  ['Freestyle', '90 seconds', 'Start run'],
  ['Time trial', 'Solo laps', 'Start laps'],
  ['Free ride', 'Open fields · 22 jumps', 'Free ride'],
];
export const weatherNames = ['Golden hour', 'High noon', 'Rain'];
export const ordinal = ['', '1ST', '2ND', '3RD', '4TH'];
export const colors = ['#5192ff', '#ff4331', '#ffe159', '#94e746'];
export const jumpsNames = [
  'TABLETOP',
  'SILO LAUNCH',
  'THE KICKER',
  'LONG TABLE',
  'TWIN PEAKS I',
  'TWIN PEAKS II',
  'HAYLOFT',
];
export const freestyleGoals = [2500, 5000, 8500];
export function medal(points) {
  return ['RUN COMPLETE', 'BRONZE', 'SILVER', 'GOLD'][freestyleGoals.filter((g) => points >= g).length];
}
export class Round {
  constructor(r, kind, weather) {
    this.r = r;
    this.kind = kind;
    this.wet = weather === 2;
    this.race = kind === 0 ? new Race(r) : null;
    for (const bot of this.race?.bots || []) bot.wet = this.wet;
    this.finished = false;
    this.clock = 0;
    this.launch = this.race ? 2.25 : 0;
    this.elapsed = 0;
    this.maxSpeed = 0;
    this.longest = 0;
    this.bestTrick = 0;
    this.drift = 0;
    this.driftTime = 0;
    this.message = '';
    this.flash = 0;
    this.maxChain = 0;
  }
  get count() {
    return Math.max(0, Math.ceil(this.launch / 0.75 - 1e-7));
  }
  get remaining() {
    return Math.max(0, 90 - this.elapsed);
  }
  step(input, assisted) {
    if (this.finished) return;
    const r = this.r;
    if (this.launch > 1e-7) {
      this.launch -= dt;
      r.rpm += (1800 + input.gas * (6600 + Math.sin(this.launch * 37) * 450) - r.rpm) * dt * 12;
      if (this.launch <= 1e-7) {
        this.launch = 0;
        r.rpm = 1600;
      }
      return;
    }
    this.clock++;
    this.elapsed = this.clock * dt;
    this.flash = Math.max(0, this.flash - dt);
    const wasAir = !r.grounded,
      startScrapes = r.scrapes;
    const steer = r.roam ? input.steer : assist(r, input.steer, assisted ? 0.81 : 0);
    // Give countersteering more bite while sliding and ease lateral slip on release.
    const drift = input.drift && r.grounded && r.speed > 8;
    const catchSlide = drift && !r.roam ? clip((r.yaw - r.travel) * 0.67, -0.34, 0.34) : 0;
    const command = { ...input, steer: clip(steer - catchSlide, -1, 1), drift, wet: this.wet };
    r.step(command);
    if (this.race) {
      this.race.step();
      this.finished = this.race.finished;
    } else if (this.kind === 1 && this.remaining <= 0 && r.grounded) this.finished = true;
    this.maxSpeed = Math.max(this.maxSpeed, r.speed);
    if (wasAir && r.grounded && !r.dirty) {
      this.longest = Math.max(this.longest, r.airDist);
      this.bestTrick = Math.max(this.bestTrick, r.bonus);
      this.maxChain = Math.max(this.maxChain, r.chain);
    }
    if (r.scrapes !== startScrapes) {
      this.drift = this.driftTime = 0;
      this.note(r.roam ? 'HOLD BRAKE TO REVERSE' : 'WIDE!  GET BACK ON LINE');
    } else if (drift && Math.abs(r.yaw - r.travel) > 0.115) {
      this.drift += r.speed * dt;
      this.driftTime += dt;
    } else if (this.driftTime > 0 && (!drift || !r.grounded)) {
      if (this.drift > 4 && this.driftTime > 0.23) {
        const bonus = Math.min(180, Math.round(this.drift * 4));
        r.boost = clip(r.boost + bonus / 620, 0, 1);
        r.score += bonus;
        this.note('DRIFT  +' + bonus);
      }
      this.drift = this.driftTime = 0;
    }
  }
  note(message) {
    this.flash = 1.3;
    this.message = message;
  }
  get gap() {
    const a = this.race;
    if (!a) return '';
    const leader = a.standings[0].isPlayer;
    const opponent = a.standings[leader ? 1 : a.place - 2];
    const diff = Math.ceil(Math.abs(opponent.progress - (this.r.laps * length + this.r.s)));
    return (leader ? 'LEAD  +' : '#' + opponent.number + '   −') + diff + ' M';
  }
}
