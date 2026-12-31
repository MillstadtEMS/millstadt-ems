// One call to tick is one 60 Hz simulation frame. The host owns input edges,
// rendering, pausing and event playback. No wall clock or random rolls here.
import { roster } from './roster.mjs'

const SECOND = 60
const ROUND = 90 * SECOND
const CONTACT = 6
const COUNTER = 66
const quiet = new Set()

function boxer(team, id) {
  if (!Number.isInteger(id) || !roster[team][id]) throw new RangeError('Unknown fighter')
  return {
    ...roster[team][id], hp: 100, stamina: 100, points: 0, downs: 0,
    pose: 'idle', age: 0, duration: 0, side: 0, target: null, guard: null, special: false
  }
}

// Screen left/right, head/body. Each punch has a visible windup, damage,
// recovery delay, and an optional signature flag. Learn the sequences by
// watching the gloves. Every follow-up has a tell, even in a fast pair.
const punch = (side, target) => (tell, damage, rest, special = false) =>
  ({ side, target, tell, damage, rest, special })
const LH = punch(-1, 'head'), RH = punch(1, 'head')
const LB = punch(-1, 'body'), RB = punch(1, 'body')

// The tip on each card is an actual opening. A read describes the player's
// last successful defense. Previous punches only count within a live combo.
const plans = {
  police: [
    { // Dash alternates quick straights and finishes upstairs.
      attacks: [LH(72,12,84), RB(67,13,112), RH(74,15,76), LH(64,12,116), LB(70,13,96), RH(78,18,116,true)],
      weak: (p, read) => read?.special && read.pose === 'dodge' && p.target === 'body'
    },
    { // Rae has two high leads before sweeping left.
      attacks: [LH(64,13,62), RH(59,13,93), LH(70,19,106,true), RB(62,15,80), RH(58,14,74)],
      weak: (p, read) => read?.pose === 'duck' && p.target === 'head'
    },
    { // Bo pauses before a heavy right to the body.
      attacks: [LB(60,16,56), LH(57,14,84), RB(72,22,100,true), RB(55,17,60), LH(53,15,72)],
      weak: (p, read) => !!read && p.side < 0 && p.target === 'head'
    },
    { // Lex stays on the same hand, then switches after two shots.
      attacks: [RH(53,15,43), RB(49,17,83), LH(48,15,45), LB(59,22,87,true), RH(53,19,71), RB(52,16,58)],
      weak: (p, read, prev) => !!prev && p.side !== prev.side
    },
    { // Kit darts in low, recovers quickly, then reaches high.
      attacks: [RB(45,17,40), LH(43,16,57), LB(46,19,33), RH(54,23,90,true), LB(44,18,62)],
      weak: (p, read) => read?.target === 'body' && p.target === 'head'
    },
    { // Max works a three-beat rhythm with a delayed left at the end.
      attacks: [LB(42,19,34), RH(39,18,31), LH(56,25,82,true), RB(43,20,35), LB(39,17,38), RH(44,21,65)],
      weak: (p, read) => read?.pose === 'dodge' && read.side > 0 && p.side < 0 && p.target === 'head'
    }
  ],
  fire: [
    { // Hank doubles up on the body and loads a big high hook.
      attacks: [RH(78,15,108), LB(73,14,84), RB(68,13,120), LH(78,19,120,true), RB(70,14,96), LH(76,16,120)],
      weak: (p, read) => read?.special && read.pose === 'duck' && p.target === 'head'
    },
    { // Tess opens with two high claps and follows with two lefts.
      attacks: [LH(63,13,37), RH(65,18,116,true), LB(60,15,77), LH(63,14,86), RB(65,16,95)],
      weak: (p, read) => read?.pose === 'dodge' && read.side > 0 && p.target === 'body'
    },
    { // Luca keeps an even tempo until a high finish.
      attacks: [RB(55,15,64), LH(55,16,64), LB(55,16,64), RH(55,16,64), LH(68,20,100,true)],
      weak: (p, read, prev) => prev?.target === 'body' && p.side > 0 && p.target === 'head'
    },
    { // Nia overextends on contact, leaving an opening even on block.
      attacks: [LB(49,17,66), RH(54,15,40), RB(61,23,87,true), LH(47,16,43), RH(50,16,45), LB(51,18,81)],
      counterOnBlock: true,
      weak: (p, read) => read?.pose === 'block' && p.side < 0
    },
    { // Ozzie counts four alternating shots and takes a breath.
      attacks: [RH(49,18,36), LB(43,17,43), RH(47,18,37), LB(58,24,102,true)],
      weak: (p, read, prev) => prev?.side > 0 && prev.target === 'body' && p.side < 0 && p.target === 'head'
    },
    { // Jo climbs from low to high, resets, and climbs again faster.
      attacks: [LB(43,19,30), LH(40,17,41), RB(39,18,32), RH(51,24,74,true), RB(42,20,32), LH(41,20,66)],
      weak: (p, read, prev) => prev?.counter && prev.side < 0 && p.side > 0 && p.target === 'body'
    }
  ]
}

const modes = {
  rookie:  { tell: 16, rest: 16, window: 17, damage: .75, charge: 3, mash: -2 },
  classic: { tell: 0, rest: 0, window: 0, damage: 1, charge: 0, mash: 0 },
  pro:     { tell: -8, rest: -10, window: -8, damage: 1.15, charge: -2, mash: 2 }
}

export function createBout(team = 'police', playerIndex = 0, opponentIndex = 0, difficulty = 'classic') {
  if (team !== 'fire' && team !== 'police') throw new TypeError('Unknown corner')
  if (!Object.hasOwn(modes, difficulty)) throw new TypeError('Unknown difficulty')
  const player = boxer(team, playerIndex)
  const cpu = boxer(team === 'fire' ? 'police' : 'fire', opponentIndex)
  cpu.guard = 'head'
  const mode = modes[difficulty]
  return {
    player, cpu, phase: 'intro', phaseAge: 0, round: 1, clock: ROUND, difficulty,
    score: 0, ko: 0, counter: 0, counterMax: COUNTER + mode.window - 5 * cpu.id,
    winner: null, method: '', down: null, count: 0, mash: 0, needed: 0, standAt: 0,
    combo: 0, bestCombo: 0, comboTimer: 0, multiplier: 1, clean: 0, counters: 0,
    previous: null, read: null, special: '', hint: '', events: [], patternIndex: 0,
    rest: 96 + mode.rest - 8 * cpu.id, damage: 0,
    cover: 'head', downTap: -100, buffered: null
  }
}

function event(b, type, who = 'player', text = '', weak = false) {
  const { side, target } = b[who]
  b.events.push({ type, who, side, target, text, weak })
}

function clearCombo(b) {
  b.combo = 0
  b.comboTimer = 0
  b.multiplier = 1
  b.previous = null
}

function pose(f, name = 'idle', duration = 0, side = 0, target = null) {
  f.pose = name
  f.age = 0
  f.duration = duration
  f.side = side
  f.target = target
  f.guard = null
  f.special = false
}

function phase(b, name) {
  clearCombo(b)
  b.phase = name
  b.read = null
  b.special = ''
  b.phaseAge = 0
  b.hint = ''
  b.counter = 0
  b.downTap = -100
  b.buffered = null
}

function end(b, winner, method) {
  b.winner = winner
  b.method = method
  phase(b, 'end')
  if (winner === 'player') b.score += 1000 + 5 * Math.ceil(b.clock / SECOND)
  event(b, 'end', winner === 'cpu' ? 'cpu' : 'player', method)
}

// Charging spends the meter immediately. Only a power punch that reaches
// contact counts as used. A late start can be cut short by a hit or the bell.
function refundWindup(b) {
  if (b.player.pose === 'power' && b.player.age < 10) b.ko = 100
}

function timeUp(b) {
  refundWindup(b)
  event(b, 'bell')
  pose(b.player)
  pose(b.cpu)
  if (b.round < 3) return phase(b, 'break')
  const diff = b.player.points - b.cpu.points
  if (!diff) return end(b, 'draw', 'DRAW')
  end(b, diff > 0 ? 'player' : 'cpu', 'DECISION')
}

function nextRound(b) {
  phase(b, 'intro')
  b.round++
  b.clock = ROUND
  b.rest = 90 + modes[b.difficulty].rest - 6 * b.cpu.id
  b.cover = b.cpu.guard = 'head'
  for (const f of [b.player, b.cpu]) {
    f.downs = 0
    f.stamina = 100
    f.hp = Math.min(100, f.hp + 30)
  }
}

function knockdown(b, who, power = false) {
  const fallen = b[who]
  const other = who === 'cpu' ? b.player : b.cpu
  other.points += 20
  if (who === 'cpu') b.score += 500
  pose(other)
  pose(fallen, 'down')
  fallen.downs++
  b.down = who
  b.count = b.mash = 0
  b.needed = who === 'player' ? (fallen.downs === 1 ? 7 : 11) + modes[b.difficulty].mash : 0
  // A finisher on the second fall can keep the opponent down for ten.
  b.standAt = power && fallen.downs === 2 ? 10 : (fallen.downs === 1 ? 4 : 7)
  event(b, 'down', who, 'DOWN!')
  if (fallen.downs === 3) return end(b, who === 'cpu' ? 'player' : 'cpu', 'TKO')
  phase(b, 'count')
}

function countFrame(b) {
  if (!b.down) {
    const f = b.player.pose === 'rise' ? b.player : b.cpu
    if (++f.age < f.duration) return
    pose(f)
    b.count = b.mash = b.needed = 0
    b.rest = 84 + modes[b.difficulty].rest - 6 * b.cpu.id
    b.cover = b.cpu.guard = 'head'
    phase(b, 'fight')
    if (b.clock === 0) timeUp(b)
    return
  }

  const f = b[b.down]
  f.age++
  if (b.phaseAge % SECOND === 0) {
    b.count++
    event(b, 'count', b.down, String(b.count))
    if (b.count === 10) return end(b, b.down === 'player' ? 'cpu' : 'player', 'KO')
  }
  if (b.down === 'player' ? b.mash < b.needed || b.count < 1 : b.count < b.standAt) return

  f.hp = f.downs === 1 ? 78 : 68
  b.player.stamina = b.cpu.stamina = 100
  pose(f, 'rise', 50)
  event(b, 'rise', b.down, 'UP!')
  b.down = null
}

function finisher(fighter) {
  return plans[fighter.team][fighter.id].attacks.find(attack => attack.special)
}

function move(b, action, high) {
  const p = b.player
  if (p.pose !== 'idle' && p.pose !== 'block') {
    // Accept one late follow-up so a button just before recovery isn't lost.
    if (p.duration - p.age <= 8) b.buffered = { action, high }
    return
  }
  const dodge = action === 'left' || action === 'right'
  const defense = dodge || action === 'duck'
  const power = action === 'ko'
  if (power && b.ko < 100) return
  // A fighter's build rewards a style without restricting any of the moves.
  const specialty = defense ? 'athletic' : high ? 'lean' : 'heavy'
  const normal = defense ? 8 : high ? 12 : 14
  const cost = power ? 0 : normal - (p.build === specialty ? 2 : 0)
  if (p.stamina < cost) {
    event(b, 'tired', 'player', 'REST')
    return
  }
  p.stamina -= cost
  const side = action === 'left' || action === 'lp' ? -1 : 1
  if (defense) {
    // Lock in a well-read tell. Early movement still needs to be held.
    const c = b.cpu
    const span = c.pose === 'tell' && c.age >= 18 ? c.duration - c.age + CONTACT + 7 : 44
    pose(p, dodge ? 'dodge' : 'duck', span, dodge ? side : 0)
    return
  }
  if (power) {
    b.ko = 0
    const attack = finisher(p)
    pose(p, 'power', 32, attack.side, attack.target)
    p.special = true
  } else {
    pose(p, 'punch', 20, side, high ? 'head' : 'body')
  }
  event(b, 'swing')
}

// Call once per rising edge. Holding a button never generates mash progress.
export function press(b, action, held = quiet) {
  const fist = action === 'lp' || action === 'rp'
  if (b.phase === 'count' && b.down === 'player' && fist) {
    b.mash = Math.min(b.needed, b.mash + 1)
    return
  }
  if (b.phase !== 'fight') return
  if (action === 'down') {
    if (b.phaseAge - b.downTap <= 18) {
      b.downTap = -100
      move(b, 'duck', false)
    } else {
      b.downTap = b.phaseAge
      if (b.player.pose === 'idle') pose(b.player, 'block')
    }
  } else if (fist || action === 'left' || action === 'right' || action === 'ko') {
    move(b, action, held.has('up'))
  }
}

function defend(b) {
  const p = b.player, c = b.cpu
  b.hint = ''
  b.special = ''
  const slip = p.pose === 'dodge' || (p.pose === 'duck' && c.target === 'head')
  const block = p.pose === 'block' && p.stamina >= 23
  if (block) {
    p.stamina -= 23
    event(b, 'guard', 'cpu', 'BLOCK')
    if (!plans[c.team][c.id].counterOnBlock) return
  }
  if (slip || block) {
    b.counter = b.counterMax
    b.read = { pose: p.pose, side: p.side, target: c.target, special: c.special }
    if (slip) {
      b.score += 50
      event(b, 'evade', 'player', 'COUNTER!')
      // Let the player answer promptly even after a last-frame slip.
      p.duration = p.age + 6
    }
    return
  }
  clearCombo(b)
  const damage = Math.min(b.damage, p.hp)
  c.points += damage
  p.hp -= damage
  if (c.target === 'body') p.stamina = Math.max(0, p.stamina - 10)
  refundWindup(b)
  pose(p, 'hit', 18, c.side, c.target)
  b.buffered = null
  event(b, 'hit', 'cpu')
  if (!p.hp) knockdown(b, 'player')
}

function strike(b) {
  const p = b.player, c = b.cpu
  const power = p.pose === 'power'
  const counter = b.counter > 0
  const high = p.target === 'head'
  const weak = !power && !!plans[c.team][c.id].weak(p, b.read, b.previous)
  // A windup protects both levels. A charged punch breaks through, and
  // exploiting a specific weakness beats the normal single-level guard.
  const committed = c.pose === 'tell' || c.pose === 'punch'
  if (!power && !counter && (committed || (!weak && c.guard === p.target))) {
    if (!committed) c.stamina = Math.max(0, c.stamina - 4)
    event(b, 'guard', 'player', 'GUARD')
    return
  }
  const base = power ? 42 - c.id * 2 : (high ? 9 : 7) + (counter ? 9 : 0) - Math.floor(c.id / 2)
  const damage = Math.min(c.hp, base + (weak ? 5 : 0))
  b.clean++
  if (counter) b.counters++
  b.combo++
  b.bestCombo = Math.max(b.bestCombo, b.combo)
  b.comboTimer = 210
  b.multiplier = Math.min(4, 1 + Math.floor(b.combo / 3))
  b.previous = { side: p.side, target: p.target, counter }
  b.read = null
  b.special = ''
  b.score += ((power ? 400 : counter ? 250 : 100) + (weak ? 100 : 0)) * b.multiplier
  p.points += damage
  c.hp -= damage
  c.stamina = Math.max(0, c.stamina - (high ? 3 : 16))
  b.counter = 0
  b.hint = ''
  b.cover = p.target
  pose(c, 'hit', power ? 24 : 12, p.side, p.target)
  // A heavy, fully committed signature leaves a longer follow-up opening.
  if (power) b.rest = Math.round(finisher(p).rest * 2 / 3)
  const label = power ? p.signature : weak ? 'WEAK SPOT!' : counter ? 'COUNTER!' : ''
  event(b, power ? 'power' : counter ? 'counter' : 'hit', 'player', label, weak)
  if (!power && b.ko < 100) {
    const gain = 13 + modes[b.difficulty].charge - Math.floor(c.id / 2)
    b.ko = Math.min(100, b.ko + gain * (counter ? 2 : 1))
    if (b.ko === 100) event(b, 'ready', 'player', 'KO READY')
  }
  if (!c.hp) knockdown(b, 'cpu', power)
}

function playerFrame(b, held) {
  const p = b.player, c = b.cpu
  p.age++
  if ((p.pose === 'punch' && p.age === CONTACT) || (p.pose === 'power' && p.age === 10)) strike(b)
  if (b.phase !== 'fight') return
  if (p.pose === 'block' && !held.has('down')) pose(p)
  if (p.duration && p.age >= p.duration) {
    const heldSlip = p.pose === 'dodge' && held.has(p.side < 0 ? 'left' : 'right')
    const heldDuck = p.pose === 'duck' && held.has('down')
    // A short tell may already have transitioned into glove travel when
    // an early held slip needs extending. Keep it live until actual contact.
    const incoming = c.pose === 'tell' ? c.duration - c.age + CONTACT
      : c.pose === 'punch' ? CONTACT - c.age : 0
    if ((heldSlip || heldDuck) && incoming > 0) {
      p.duration += incoming + 6
    } else {
      pose(p)
      if (b.buffered) {
        const { action, high } = b.buffered
        b.buffered = null
        move(b, action, high)
      }
    }
  }
  if (p.pose === 'idle' && held.has('down')) pose(p, 'block')
  if (p.pose === 'idle') p.stamina = Math.min(100, p.stamina + 0.32)
}

function cpuFrame(b) {
  const c = b.cpu
  if (b.counter && --b.counter === 0) b.read = null
  c.age++
  if (c.pose === 'punch' && c.age === CONTACT) defend(b)
  if (b.phase !== 'fight') return
  if (c.pose === 'tell' && c.age === c.duration) {
    pose(c, 'punch', 23, c.side, c.target)
    c.special = !!b.special
    c.stamina = Math.max(0, c.stamina - 10)
    event(b, 'swing', 'cpu')
  } else if (c.duration && c.age >= c.duration) pose(c)

  if (c.pose === 'idle' || c.pose === 'hit') {
    if (b.rest > 0) b.rest--
    if (c.pose !== 'idle') return
    c.stamina = Math.min(100, c.stamina + 0.16 + 0.025 * c.id)
    c.guard = b.counter || c.stamina < 12 ? null : b.cover
    if (b.rest > 0 || b.counter) return

    const attacks = plans[c.team][c.id].attacks
    const { side, target, tell, damage, rest, special } = attacks[b.patternIndex++ % attacks.length]
    const mode = modes[b.difficulty]
    const rounds = b.round - 1
    // Even the final pro round gives at least half a second plus travel.
    pose(c, 'tell', Math.max(30, tell + mode.tell - rounds * 3), side, target)
    c.special = special
    b.special = special ? c.signature : ''
    b.damage = Math.round(damage * mode.damage)
    b.rest = Math.max(14, rest + mode.rest - rounds * 6)
    b.hint = target === 'head' && damage >= 18 ? 'DUCK' : side < 0 ? 'DODGE RIGHT' : 'DODGE LEFT'
  }
}

export function tick(b, held = quiet) {
  if (b.phase === 'end') return
  b.phaseAge++
  if (b.phase === 'intro') {
    if (b.phaseAge >= 90) {
      phase(b, 'fight')
      event(b, 'bell')
    }
    return
  }
  if (b.phase === 'break') {
    if (b.phaseAge >= 240) nextRound(b)
    return
  }
  if (b.phase === 'count') return countFrame(b)
  b.clock--
  if (b.comboTimer && --b.comboTimer === 0) clearCombo(b)
  playerFrame(b, held)
  if (b.phase === 'fight') cpuFrame(b)
  // A fall on the bell completes its count before a break or points result.
  if (b.clock === 0 && b.phase === 'fight') timeUp(b)
}
