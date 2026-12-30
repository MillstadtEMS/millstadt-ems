import { World, Body, Vec3, Sphere, Box, Material, ContactMaterial } from './cannon.mjs'

const HEAD = 18.288, HALF_LANE = 0.527, RADIUS = 0.1085, PIN_CENTER = 0.147
const STEP = 1 / 180
const clamp = (n, lo, hi) => Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : 0
const smooth = t => t * t * (3 - 2 * t)

export function fullRack() {
  const pins = []
  for (let row = 0; row < 4; row++) {
    for (let i = 0; i <= row; i++) {
      pins.push({id: pins.length + 1, x: (i - row / 2) * .3048, z: -HEAD - row * .3048 * Math.sqrt(.75)})
    }
  }
  return pins
}

// Aim is where the launch line intersects the headpin plane, in metres.
// The skid gives way to a late hook on the dry boards. Faster shots break less.
export function laneX({x = 0, aim = 0, power = .65, hook = 0}, distance) {
  const turn = Math.max(0, (distance - 10) / (HEAD - 10))
  return x + (aim - x) * distance / HEAD + hook * (1.08 - .72 * power) * turn * turn
}

function deck(shot) {
  const world = new World({gravity: new Vec3(0, -9.81, 0), allowSleep: true})
  world.broadphase.useBoundingBoxes = true
  const wood = new Material(), resin = new Material(), pin = new Material(), wall = new Material()
  const pair = (a, b, restitution, friction) =>
    world.addContactMaterial(new ContactMaterial(a, b, {restitution, friction}))
  pair(wood, pin, .18, .22)
  pair(wood, resin, .03, .12)
  pair(resin, pin, .62, .06)
  pair(pin, pin, .65, .10)
  pair(pin, wall, .51, .15)
  pair(resin, wall, .12, .18)

  function box(material, x, y, z, w, h, d) {
    world.addBody(new Body({shape: new Box(new Vec3(w / 2, h / 2, d / 2)), material,
      position: new Vec3(x, y, z)}))
  }
  box(wood, 0, -.09, -17.4, 1.054, .18, 4.08)
  box(wood, 0, -.16, -17.4, 1.52, .16, 4.08)
  for (const side of [-1, 1]) box(wall, side * .81, .2, -18.55, .10, .61, 1.92)

  const ball = new Body({mass: 6.8, shape: new Sphere(RADIUS), material: resin, angularDamping: .08})
  world.addBody(ball)
  let touched = false, lastSound = -1
  function impact({body, contact}) {
    if (body.material === pin && (contact.bi === ball || contact.bj === ball)) touched = true
    const velocity = Math.abs(contact.getImpactVelocityAlongNormal())
    if (velocity < .55 || ((contact.bi === ball || contact.bj === ball) && body.material === wood)) return
    const type = contact.bi === ball || contact.bj === ball ? 'ball' : 'pin'
    // Several parts of a compound body can hit within a single solver tick.
    if (shot.time - lastSound < .018) return
    lastSound = shot.time
    shot.hits.push({time: shot.time, type, strength: Math.min(1, velocity / 6)})
  }
  ball.addEventListener('collide', impact)
  const pins = shot.pins.map(({x, z}) => {
    const body = new Body({mass: 1.55, material: pin, position: new Vec3(x, PIN_CENTER, z),
      linearDamping: .06, angularDamping: .30, sleepSpeedLimit: .11, sleepTimeLimit: .15})
    // Compound profile with a flat four-point base, belly, neck and rounded cap.
    for (const [height, radius] of [[.050,.046],[.113,.061],[.165,.05],[.21,.034],[.252,.025],[.294,.028],[.339,.042]]) {
      body.addShape(new Sphere(radius), new Vec3(0, height - PIN_CENTER, 0))
    }
    for (const dx of [-.017, .017]) for (const dz of [-.017, .017]) {
      body.addShape(new Sphere(.011), new Vec3(dx, .011 - PIN_CENTER, dz))
    }
    // Override the box estimate for a bottom-heavy pin with a narrow spin axis.
    body.inertia.set(.017, .002, .017)
    body.invInertia.set(1 / .017, 1 / .002, 1 / .017)
    body.updateInertiaWorld(true)
    world.addBody(body)
    body.sleep()
    body.addEventListener('collide', event => {
      if (event.body !== ball && body.id > event.body.id) impact(event)
    })
    return body
  })
  return {world, pins, ball, get touched() { return touched }}
}

function sync(view, body) {
  const {position, quaternion} = body
  view.x = position.x
  view.y = position.y
  view.z = position.z
  view.q[0] = quaternion.x
  view.q[1] = quaternion.y
  view.q[2] = quaternion.z
  view.q[3] = quaternion.w
}

function upright(view) {
  const {x, y, z, q} = view
  return 1 - 2 * (q[0] ** 2 + q[2] ** 2) > .976 && y > .13 &&
    Math.abs(x) <= HALF_LANE && z >= -19.44
}

// The guide and rolling ball share one path until the ball reaches the deck.
// Every replay uses the same ticks irrespective of renderer frame rate.
export function createShot(input = {}, rack = fullRack()) {
  const {x = 0, aim = 0, power = .65, hook = 0} = input
  const controls = {x: clamp(x, -.5, .5), aim: clamp(aim, -1, 1), power: clamp(power, 0, 1), hook: clamp(hook, -1, 1)}
  const speed = (10 + 12 * controls.power) * .44704
  const ball = {id: 0, x: controls.x, y: RADIUS, z: 0, q: [0, 0, 0, 1]}
  const pins = rack.map(({id,x,z}) => ({id,x,y:PIN_CENTER,z,q:[0,0,0,1]}))
  const shot = {ball, pins, time: 0, done: false, gutter: false, remaining: [], hits: [], step}
  const simulation = deck(shot)
  const {world, ball: rolling, pins: bodies} = simulation
  const start = Math.min(19.4, ...pins.map(pin => -pin.z)) - .25
  const omega = rolling.angularVelocity
  const side = new Vec3(1, 1, 1)
  let elapsed = 0, tick = 0, inPlay = false, dropped = 0, deckTime = 0

  function step(seconds) {
    if (shot.done || !Number.isFinite(seconds) || seconds < 0) return
    elapsed += seconds
    while (!shot.done && (tick + 1) * STEP <= elapsed + 1e-9) {
      shot.time = ++tick * STEP
      if (inPlay) collide()
      else approach()
    }
    sync(ball, rolling)
    pins.forEach((pin, i) => sync(pin, bodies[i]))
    if (shot.done) shot.remaining = pins.filter(upright).map(({id,x,z}) => ({id,x,z}))
  }

  function approach() {
    const t = shot.time
    const distance = speed * t - .09 * t * t
    const dx = laneX(controls, distance)
    const vz = -speed + .18 * t
    const vx = -vz * (laneX(controls, distance + .001) - dx) * 1000
    const skid = 1 - smooth(Math.min(1, distance / 15))
    omega.set(vz / RADIUS * (1 - .32 * skid), -controls.hook * 16,
      vx / RADIUS - controls.hook * skid * 11)
    rolling.quaternion.integrate(omega, STEP, side, rolling.quaternion)
    rolling.quaternion.normalize()
    if (Math.abs(dx) > HALF_LANE || shot.gutter) {
      if (!shot.gutter) {
        shot.gutter = true
        dropped = distance
        shot.hits.push({time: t, type: 'gutter', strength: .75})
      }
      const fall = smooth(Math.min(1, (distance - dropped) / .89))
      rolling.position.set(Math.sign(laneX(controls, dropped)) * (HALF_LANE + .11 * fall),
        RADIUS - .105 * fall, -distance)
      if (distance > 19.8) shot.done = true
      return
    }
    rolling.position.set(dx, RADIUS, -distance)
    rolling.velocity.set(vx, 0, vz)
    if (distance >= start) inPlay = true
  }

  function collide() {
    // A ball can cross into the gutter just before the corner pin. Once down,
    // it cannot return to the deck and score. Deflections after impact count.
    const distance = speed * shot.time - .09 * shot.time ** 2
    if (!simulation.touched && distance < 19.15 && Math.abs(laneX(controls, distance)) > HALF_LANE) {
      inPlay = false
      approach()
      return
    }
    deckTime += STEP
    world.step(STEP)
    // Limit the upward correction when a fallen pin wedges under the ball.
    rolling.velocity.y = Math.min(.85, rolling.velocity.y)
    for (const body of world.bodies) {
      if (body.position.y < -1 && body.sleepState !== Body.SLEEPING) body.sleep()
    }
    if (deckTime >= 1.7) shot.done = true
  }
  rolling.position.set(controls.x, RADIUS, 0)
  return shot
}
