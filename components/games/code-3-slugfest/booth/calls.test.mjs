import assert from 'node:assert/strict'
import { test } from 'node:test'
import { calls, callAliases, createCaller } from './calls.js'

const names = { home: 'Millstadt EMS', away: 'St. Clair County Sheriff', team: 'Millstadt EMS' }
const sports = ['ice', 'blitz', 'jam', 'slugfest']
const common = 'intro matchup drive score hit save steal miss streak comeback late overtime win'.split(' ')
const native = {
  ice: 'drop shot one pass save hit deke glass fight buzzer goal fire',
  blitz: 'catch receiverFire sackFire spin hurdle touchdown safety first pick turnover sack incomplete out hit tackle gain tie',
  jam: 'tip restart basket dunk three block shatter oop fire shove rebound turnover lob break final',
  slugfest: 'drive gap strike miss looking strikeout batFire armFire flyOut dive wall single double turboDouble turboTriple homer grandSlam walkoff',
}
const normalize = line => line.toLowerCase().replace(/[^a-z0-9{}]+/g, ' ').trim()

test('all four sports cover the shared and native play calls with at least ten variations', () => {
  assert.deepEqual(Object.keys(calls).sort(), sports.slice().sort())
  for (const sport of sports) {
    for (const key of [...common, ...native[sport].split(' ')]) {
      const variants = calls[sport][key]
      assert.ok(Array.isArray(variants), sport + '/' + key)
      assert.ok(variants.length >= 10, sport + '/' + key)
    }
  }
})

test('recording banks exclude aliases, duplicate text and malformed templates', () => {
  const scripts = new Set()
  for (const [sport, banks] of Object.entries(calls)) {
    for (const [key, variants] of Object.entries(banks)) {
      assert.ok(variants.length >= 10)
      assert.match(key, /^[a-z][a-zA-Z]*$/)
      const slots = key === 'matchup' ? ['{away}', '{home}'] : key === 'win' ? ['{team}'] : []
      for (const text of variants) {
        assert.ok(text && text === text.trim())
        assert.doesNotMatch(text, /[<>\r\n;:]|  /)
        assert.match(text, /[?!.]$/)
        assert.deepEqual((text.match(/\{\w+\}/g) ?? []).sort(), slots, text)
        assert.doesNotMatch(text.replace(/\{\w+\}/g, ''), /[{}]/)
        const normalized = normalize(text)
        assert.equal(scripts.has(normalized), false, 'Duplicate recording ' + text)
        scripts.add(normalized)
      }
    }
    for (const [alias, key] of Object.entries(callAliases[sport])) {
      assert.ok(Object.keys(banks).includes(key))
      assert.equal(Object.keys(banks).includes(alias), false)
      assert.equal(banks[alias], banks[key])
    }
  }
})

test('three full shuffled cycles per event rotate all lines without consecutive repeats', () => {
  let state = 39
  const next = createCaller(() => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0
    return state / 4294967296
  })
  let last = ''
  for (const [sport, banks] of Object.entries(calls)) {
    for (const [key, variants] of Object.entries(banks)) {
      for (let round = 0; round < 3; round++) {
        const ids = new Set()
        for (let i = 0; i < variants.length; i++) {
          const result = next(sport, key, names)
          assert.equal(result.template, variants[result.index])
          assert.equal(result.id, [sport, key, result.index].join('/'))
          assert.notEqual(result.text, last)
          assert.doesNotMatch(result.text, /[{}]/)
          if (key === 'matchup') {
            assert.ok(result.text.includes(names.home))
            assert.ok(result.text.includes(names.away))
          }
          if (key === 'win') assert.ok(result.text.includes(names.team))
          last = result.text
          ids.add(result.id)
        }
        assert.equal(ids.size, variants.length)
      }
    }
  }
})

test('aliases share the rotation even if a shuffle starts with the previous line', () => {
  // The first shuffle leaves the list in order. The second starts with index 0.
  let draws = 0
  const next = createCaller(() => ++draws < calls.ice.goal.length ? .99999 : 0)
  const results = Array.from({ length: calls.ice.goal.length * 2 },
    (_, i) => next('ice', i % 2 ? 'score' : 'goal'))
  for (let i = 1; i < results.length; i++) {
    assert.equal(results[i].event, 'goal')
    assert.notEqual(results[i].text, results[i - 1].text)
  }
})

test('reject missing agency names and unrecognized keys before starting a recording', () => {
  const next = createCaller()
  assert.throws(() => next('jam', 'matchup', { home: 'Millstadt Fire' }), /away/)
  assert.throws(() => next('ice', 'win', { team: ' ' }), /team/)
  assert.throws(() => next('unknown', 'goal'), /Unknown announcer event/)
  assert.throws(() => next('slugfest', 'fight'), /Unknown announcer event/)
  assert.throws(() => next('ice', 'constructor'), /Unknown announcer event/)
})

test('baseball uses outs and innings, never a countdown or a tackle', () => {
  for (const line of Object.values(calls.slugfest).flat()) {
    assert.doesNotMatch(line, /\b(clock|seconds|buzzer|tackle|brawl|fight|overtime)\b/i)
  }
  assert.ok(calls.slugfest.overtime.some(text => /extra innings/i.test(text)))
})
