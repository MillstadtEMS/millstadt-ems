// Ten-pin scoring. Each player's history is a flat list of pins down per shot.
// Recompute from the roll log so replays and late joiners have the same card.
export function score(rolls = []) {
  if (!Array.isArray(rolls) || rolls.length > 21) throw new RangeError('Invalid scorecard')
  const frames = Array.from({length: 10}, () => ({rolls: [], marks: [], total: null}))
  let index = 0, total = 0, standing = 10, fresh = true, done = false

  for (const pins of rolls) {
    if (done || !Number.isInteger(pins) || pins < 0 || pins > standing) {
      throw new RangeError('Invalid pin count for this roll')
    }
    const frame = frames[index]
    frame.rolls.push(pins)
    standing -= pins
    // A zero followed by ten is a spare, even though ten pins were standing.
    frame.marks.push(!standing ? fresh ? 'X' : '/' : pins ? String(pins) : '-')
    const last = index === 9
    const count = frame.rolls.length
    const end = last
      ? count === 3 || (count === 2 && frame.rolls[0] + pins < 10)
      : count === 2 || standing === 0
    done = last && end
    fresh = !done && (end || !standing)
    if (fresh) standing = 10
    if (end && !last) index++
  }

  // A strike or spare stays blank until all the bonus balls have been bowled.
  let offset = 0
  for (let i = 0; i < index || (i === 9 && done); i++) {
    const frame = frames[i]
    const count = i === 9 ? frame.rolls.length : frame.marks.includes('X') || frame.marks.includes('/') ? 3 : 2
    if (offset + count > rolls.length) break
    for (let j = 0; j < count; j++) total += rolls[offset + j]
    frame.total = total
    offset += frame.rolls.length
  }

  return {frames, total, frame: index + 1, ball: done ? frames[index].rolls.length : frames[index].rolls.length + 1,
    standing, fresh, done}
}

// Project the rack onto its seven columns. Overlapping "sleeper" pins share a
// column. Check the pin directly in front of each adjacent pair separately:
// for 5–6–9, the 9 fills the projected gap but the 3 ahead is still down.
const columns = [null, 0, -1, 1, -2, 0, 2, -3, -1, 1, 3]
const pairs = [[2,3,1], [4,5,2], [5,6,3], [7,8,4], [8,9,5], [9,10,6]]
export function isSplit(remaining) {
  if (remaining.length < 2 || remaining.some(pin => pin.id === 1)) return false
  const standing = new Set(remaining.map(pin => pin.id))
  if (pairs.some(([a,b,front]) => standing.has(a) && standing.has(b) && !standing.has(front))) return true
  const left = new Set(remaining.map(pin => columns[pin.id]))
  return Math.max(...left) - Math.min(...left) + 1 > left.size
}
