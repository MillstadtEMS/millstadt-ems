import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import { teams } from './teams.js'

const local = path => readFileSync(new URL(path, import.meta.url))

test('each requested department and community has a team and unique scoreboard label', () => {
  const names = new Set(teams.map(t => t.name))
  for (const name of ['Millstadt EMS', 'Millstadt Fire', 'Millstadt PD', 'Columbia EMS',
    'Columbia PD', 'St. Clair County Sheriff', 'Belleville PD', 'Belleville Fire', 'MedStar']) {
    assert.ok(names.has(name), name)
  }
  for (const city of ['Swansea', "O'Fallon", 'Mascoutah', 'Freeburg', 'Fairview Heights',
    'Shiloh', 'Smithton', 'Dupo', 'Cahokia Heights', 'Waterloo']) {
    assert.ok(teams.some(t => t.name.startsWith(city + ' ')), city)
  }
  for (const field of ['id', 'name', 'short']) {
    assert.equal(new Set(teams.map(t => t[field])).size, teams.length, field)
  }
  for (const t of teams) {
    assert.match(t.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    assert.match(t.short, /^[A-Z0-9]{1,5}$/)
  }
})

test('home, away and alternate shirts are distinct, with legible numbers', () => {
  const luminance = hex => {
    const channels = hex.slice(1).match(/../g).map(byte => parseInt(byte, 16) / 255)
    const [r, g, b] = channels.map(c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4)
    return .2126 * r + .7152 * g + .0722 * b
  }
  for (const { name, kits } of teams) {
    assert.equal(kits.length, 3, name)
    assert.equal(new Set(kits.map(k => k.shirt)).size, 3, name)
    for (const kit of kits) {
      for (const key of ['shirt', 'cap', 'trim', 'pants', 'ink']) {
        assert.match(kit[key], /^#[a-f0-9]{6}$/i, name + ' ' + key)
      }
      const a = luminance(kit.shirt), b = luminance(kit.ink)
      assert.ok((Math.max(a,b) + .05) / (Math.min(a,b) + .05) >= 4.5, name)
    }
  }
})

test('only local PNG files or number placeholders, with original Millstadt EMS art intact', () => {
  const root = '../../../public/assets/logos/'
  for (const { logo, name } of teams) {
    if (logo === null) continue
    assert.match(logo, /^[a-z0-9-]+\.png$/, name)
    const png = local(root + logo)
    assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', name)
    assert.ok(png.readUInt32BE(16) && png.readUInt32BE(20), name)
  }
  const ems = teams.find(t => t.name === 'Millstadt EMS')
  assert.deepEqual(local(root + ems.logo), local('../../../public/games/kart-rush/assets/brand.png'))
})

test('the 25 starting agencies each have their own registered artwork and three named variants', () => {
  const logos = new Set(teams.map(team => team.logo))
  assert.equal(logos.size, teams.length)
  for (const team of teams) {
    assert.equal(team.logo, 'slugfest-' + team.id + '.png')
    assert.deepEqual(team.kits.map(kit => kit.style), ['home','away','alternate'])
    for (const kit of team.kits) {
      assert.equal(kit.name, team.name)
      assert.equal(kit.short, team.short)
      assert.match(kit.accent, /^#[a-f0-9]{6}$/i)
    }
  }
})
