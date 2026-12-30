// One call to tick is one 60 Hz simulation frame. The host owns input edges,
// rendering, pausing and event playback. No wall clock or random rolls here.
const SECOND = 60
const ROUND = 90 * SECOND
const CONTACT = 6
const COUNTER = 66
const quiet = new Set()

function boxer(team) {
  return {
    team, name: team === 'police' ? 'DASH MERCER' : 'HANK FLINT',
    hp: 100, stamina: 100, points: 0, downs: 0,
    pose: 'idle', age: 0, duration: 0, side: 0, target: null, guard: null
  }
}

// Side is always screen left (-1) or right (+1), including the facing boxer.
// Dash alternates quick straight shots. Hank favors a slower high hook and
// doubles up on the body. Read each entry as side, level, tell, damage, rest.
const patterns = {
  police: [
    [-1, 'head', 72, 12, 84], [1, 'body', 67, 13, 112],
    [1, 'head', 74, 15, 76], [-1, 'head', 64, 12, 116],
    [-1, 'body', 70, 13, 96], [1, 'head', 78, 18, 116]
  ],
  fire: [
    [1, 'head', 78, 15, 108], [-1, 'body', 73, 14, 84],
    [1, 'body', 68, 13, 120], [-1, 'head', 78, 19, 120],
    [1, 'body', 70, 14, 96], [-1, 'head', 76, 16, 120]
  ]
}

export function createBout(team = 'police') {
  if (team !== 'fire' && team !== 'police') throw new TypeError('Unknown corner')
  const player = boxer(team)
  const cpu = boxer(team === 'fire' ? 'police' : 'fire')
  cpu.guard = 'head'
  return {
    player, cpu, phase: 'intro', phaseAge: 0, round: 1, clock: ROUND,
    score: 0, ko: 0, counter: 0, winner: null, method: '',
    down: null, count: 0, mash: 0, needed: 0, standAt: 0,
    hint: '', events: [], patternIndex: 0, rest: 96, damage: 0,
    cover: 'head', downTap: -100, buffered: null
  }
}

function event(b, type, who = 'player', text = '') {
  const { side, target } = b[who]
  b.events.push({ type, who, side, target, text })
}

function pose(f, name = 'idle', duration = 0, side = 0, target = null) {
  f.pose = name
  f.age = 0
  f.duration = duration
  f.side = side
  f.target = target
  f.guard = null
}

function phase(b, name) {
  b.phase = name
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
  b.rest = 90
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
  b.needed = who === 'player' ? (fallen.downs === 1 ? 7 : 11) : 0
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
    b.rest = 84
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
  const cost = power ? 0 : defense ? 8 : high ? 12 : 14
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
  if (power) b.ko = 0
  pose(p, power ? 'power' : 'punch', power ? 32 : 20, side, high || power ? 'head' : 'body')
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
  if (p.pose === 'dodge' || (p.pose === 'duck' && c.target === 'head')) {
    b.counter = COUNTER
    b.score += 50
    event(b, 'evade', 'player', 'COUNTER!')
    // Let the player answer promptly even after a last-frame slip.
    p.duration = p.age + 6
    return
  }
  if (p.pose === 'block' && p.stamina >= 23) {
    p.stamina -= 23
    event(b, 'guard', 'cpu', 'BLOCK')
    return
  }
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
  // No stunlock from jabs. A wound-up opponent protects both levels, but
  // cannot stop a charged power punch. A clean counter ignores all defense.
  const committed = c.pose === 'tell' || c.pose === 'punch'
  if (!power && !counter && (committed || c.guard === p.target)) {
    if (!committed) c.stamina = Math.max(0, c.stamina - 4)
    event(b, 'guard', 'player', 'GUARD')
    return
  }
  const damage = Math.min(c.hp, power ? 42 : (high ? 9 : 7) + (counter ? 9 : 0))
  b.score += (power ? 400 : counter ? 250 : 100)
  p.points += damage
  c.hp -= damage
  c.stamina = Math.max(0, c.stamina - (high ? 3 : 16))
  b.counter = 0
  b.hint = ''
  b.cover = p.target
  pose(c, 'hit', power ? 24 : 12, p.side, p.target)
  if (power) b.rest = 80
  event(b, power ? 'power' : counter ? 'counter' : 'hit', 'player', power ? 'POW!' : counter ? 'COUNTER!' : '')
  if (!power && b.ko < 100) {
    b.ko = Math.min(100, b.ko + (counter ? 26 : 13))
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
    if ((heldSlip || heldDuck) && c.pose === 'tell') {
      p.duration += c.duration - c.age + CONTACT + 6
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
  if (b.counter) b.counter--
  c.age++
  if (c.pose === 'punch' && c.age === CONTACT) defend(b)
  if (b.phase !== 'fight') return
  if (c.pose === 'tell' && c.age === c.duration) {
    pose(c, 'punch', 23, c.side, c.target)
    c.stamina = Math.max(0, c.stamina - 10)
    event(b, 'swing', 'cpu')
  } else if (c.duration && c.age >= c.duration) pose(c)

  if (c.pose === 'idle' || c.pose === 'hit') {
    if (b.rest > 0) b.rest--
    if (c.pose !== 'idle') return
    c.stamina = Math.min(100, c.stamina + 0.16)
    c.guard = b.counter || c.stamina < 12 ? null : b.cover
    if (b.rest > 0 || b.counter) return

    const attacks = patterns[c.team]
    const [side, level, tell, damage, rest] = attacks[b.patternIndex++ % attacks.length]
    pose(c, 'tell', tell - (b.round - 1) * 3, side, level)
    b.damage = damage
    b.rest = rest - (b.round - 1) * 6
    b.hint = level === 'head' && damage >= 18 ? 'DUCK' : side < 0 ? 'DODGE RIGHT' : 'DODGE LEFT'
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
  playerFrame(b, held)
  if (b.phase === 'fight') cpuFrame(b)
  // A fall on the bell completes its count before a break or points result.
  if (b.clock === 0 && b.phase === 'fight') timeUp(b)
}
