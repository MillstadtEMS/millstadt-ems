import { World, Body, Vec3, Sphere, Box, Material, ContactMaterial } from './cannon.mjs'

const HEAD = 18.288, HALF_LANE = 0.527, RADIUS = 0.1085, PIN_CENTER = 0.147
const STEP = 1 / 180, PIN_GROUP = 1, BALL_GROUP = 2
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

// Distances are in metres. The break starts on the taper of the oil pattern.
// Outside boards grip a little sooner. On a dry lane the ball starts turning
// sooner but spends more of the back end rolling with its axis lined up.
const oils = {
  house: {start:10.52, transition:6.5, grip:1, drag:.18},
  short: {start:8.58, transition:6.0, grip:.97, drag:.205},
  long:  {start:12.5, transition:5.2, grip:.95, drag:.145},
  dry:   {start:5.15, transition:6.1, grip:.82, drag:.245}
}
const oilFor = key => Object.prototype.hasOwnProperty.call(oils, key) ? oils[key] : oils.house

function path({x = 0, aim = 0, power = .65, hook = 0, oil}) {
  const pattern = oilFor(oil)
  const slope = (aim - x) / HEAD
  const outside = Math.abs(x + slope * pattern.start)
  const start = pattern.start - .4 * smooth(clamp((outside - .11) / .29, 0, 1))
  const bendRate = hook * (1.08 - .72 * power) * pattern.grip / 4.9
  return {x, slope, start, span: pattern.transition, bendRate}
}

// Integral of a smooth heading change. Unlike an endlessly curving parabola,
// the final roll holds its entry angle. The guide and solver use the same line.
function at({x, slope, start, span, bendRate}, distance) {
  const d = Math.max(0, distance - start), t = d / span
  const bend = t < 1 ? d * t * t * (1 - .5 * t) : d - .5 * span
  return x + slope * distance + bendRate * bend
}

export function laneX(controls, distance) {
  return at(path(controls), distance)
}

export function escortShots(shot) {
  if (shot.convoy !== true) return []
  return [-.32, .32].map(offset => ({
    ...shot, convoy:false, x:clamp(shot.x, -.15, .15) + offset,
    aim:clamp(shot.aim, -.7, .7) + offset
  }))
}

function deck(shot, tracks, emit) {
  const world = new World({gravity: new Vec3(0, -9.81, 0), allowSleep: true})
  world.broadphase.useBoundingBoxes = true
  const wood = new Material(), resin = new Material(), pin = new Material(), wall = new Material()
  const pair = (a, b, restitution, friction) =>
    world.addContactMaterial(new ContactMaterial(a, b, {restitution, friction}))
  pair(wood, pin, .18, .22)
  pair(wood, resin, .03, .12)
  pair(resin, pin, .62, .06)
  pair(resin, resin, .64, .1)
  pair(pin, pin, .65, .10)
  pair(pin, wall, .51, .15)
  pair(resin, wall, .12, .18)

  function box(material, x, y, z, w, h, d, collisionFilterMask = -1) {
    world.addBody(new Body({shape: new Box(new Vec3(w / 2, h / 2, d / 2)), material, collisionFilterMask,
      position: new Vec3(x, y, z)}))
  }
  box(wood, 0, -.09, -17.4, 1.054, .18, 4.08)
  box(wood, 0, -.16, -17.4, 1.52, .16, 4.08)
  for (const side of [-1, 1]) box(wall, side * .81, .2, -18.55, .10, .61, 1.92)

  // The pit curtain can send a pin back across the deck. The ball drops
  // through to the return. The overhead masking unit catches high flyers.
  const curtain = new Material()
  pair(pin, curtain, .32, .35)
  box(curtain, 0, .20, -19.72, 1.52, .56, .10, PIN_GROUP)
  box(wall, 0, .71, -18.14, 1.52, .23, .10)
  for (const track of tracks) {
    const ball = new Body({mass: 6.8, collisionFilterGroup: BALL_GROUP, shape: new Sphere(RADIUS), material: resin, angularDamping: .08})
    track.body = ball
    ball.position.set(track.view.x, RADIUS, 0)
    world.addBody(ball)
    ball.addEventListener('collide', ({body, contact}) => {
      if (body.material === wood) return
      if (body.material === pin && shot.impactTime === null) shot.impactTime = shot.time
      track.touched = true
      emit('ball', contact)
    })
  }
  const pins = shot.pins.map(({x, z}) => {
    const body = new Body({mass: 1.55, collisionFilterGroup: PIN_GROUP, material: pin, position: new Vec3(x, PIN_CENTER, z),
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
      if (event.body.material !== resin && body.id > event.body.id) emit('pin', event.contact)
    })
    return body
  })
  return {world, pins}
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

// A ball which crosses the lip stays in its channel. The centre follows a
// circular arc about the lip, then a short series of damped bounces.
function channel(track, age, distance) {
  const fall = .142
  const u = Math.min(1, age / fall)
  const depth = .099 * u * u
  const reach = Math.sqrt(depth * (.222 - depth))
  const after = age - fall
  const bounce = after > 0 ? .018 * Math.exp(-12 * after) * Math.abs(Math.sin(29 * after)) : 0
  const side = HALF_LANE + reach + .00065 * u + .12 * bounce
  track.body.position.set(track.bank * side, RADIUS - depth + bounce, -distance + .06 * age * age)
}

// The camera and LAN peers can advance by any frame duration. Each world is
// still stepped at a fixed cadence, with one shared deck for all three balls.
export function createShot(input = {}, rack = fullRack()) {
  const {x = 0, aim = 0, power = .65, hook = 0, oil, convoy = false} = input
  const controls = {x:clamp(x, -.5, .5), aim:clamp(aim, -1, 1), power:clamp(power, 0, 1), hook:clamp(hook, -1, 1), oil, convoy}
  if (convoy === true) {
    controls.x = clamp(x, -.15, .15)
    controls.aim = clamp(aim, -.7, .7)
  }
  const speed = (10 + 12 * controls.power) * .44704
  const {drag} = oilFor(oil)
  const tracks = [controls, ...escortShots(controls)].map((params,i) => ({
    line:path(params), view:{id:i ? -i : 0, x:params.x, y:RADIUS, z:0, q:[0,0,0,1]},
    bank:0, dropped:0, touched:false
  }))
  const ball = tracks[0].view, escorts = tracks.slice(1).map(track => track.view)
  const pins = rack.map(({id,x,z}) => ({id,x,y:PIN_CENTER,z,q:[0,0,0,1]}))
  const shot = {ball, escorts, pins, travel:0, time:0, impactTime:null, done:false, gutter:false, remaining:[], hits:[], step}
  const {world, pins:bodies} = deck(shot, tracks, emit)
  const start = Math.min(19.4, ...pins.map(pin => -pin.z)) - .25
  const axes = new Vec3(1, 1, 1)
  const lastSound = {ball:-1, pin:-1, gutter:-1}
  let elapsed = 0, tick = 0, deckTime = 0

  // Several sphere contacts can describe a single impact. Track cooldowns
  // separately from the renderer-owned queue, which can be drained any time.
  function emit(type, contact) {
    const velocity = contact ? Math.abs(contact.getImpactVelocityAlongNormal()) : 4.5
    if (velocity < .55 || shot.time - lastSound[type] < .018) return
    lastSound[type] = shot.time
    shot.hits.push({time: shot.time, type, strength: Math.min(1, velocity / 6)})
  }

  function step(seconds) {
    if (shot.done || !Number.isFinite(seconds) || seconds < 0) return
    elapsed += seconds
    while (!shot.done && (tick + 1) * STEP <= elapsed + 1e-9) {
      const t = shot.time = ++tick * STEP
      const distance = shot.travel = speed * t - .5 * drag * t * t
      for (const track of tracks) approach(track, distance, t)
      shot.gutter = tracks.every(track => track.bank !== 0)
      if (shot.gutter) shot.done = tracks.every(track => track.body.position.z < -19.8)
      else if (deckTime) collide()
      else if (distance >= start) deckTime = STEP
    }
    for (const track of tracks) sync(track.view, track.body)
    pins.forEach((pin, i) => sync(pin, bodies[i]))
    if (shot.done) shot.remaining = pins.filter(upright).map(({id,x,z}) => ({id,x,z}))
  }

  function approach(track, distance, t) {
    const {line, body} = track
    const dx = at(line, distance)
    if (!track.bank && !track.touched && distance < 19.15 && Math.abs(dx) > HALF_LANE) {
      track.bank = Math.sign(dx)
      track.dropped = t
      body.collisionFilterMask = 0
      body.sleep()
      emit('gutter')
    }
    if (deckTime && !track.bank) return
    const grip = smooth(clamp((distance - line.start) / line.span, 0, 1))
    const vz = -speed + drag * t
    const vx = -vz * (line.slope + line.bendRate * grip)
    const skid = 1 - smooth(Math.min(1, distance / (line.start + line.span)))
    const omega = body.angularVelocity
    omega.set(vz / RADIUS * (1 - .32 * skid), -controls.hook * 16,
      vx / RADIUS - controls.hook * skid * 11)
    body.quaternion.integrate(omega, STEP, axes, body.quaternion)
    body.quaternion.normalize()
    if (track.bank) channel(track, t - track.dropped, distance)
    else {
      body.position.set(dx, RADIUS, -distance)
      body.velocity.set(vx, 0, vz)
    }
  }

  function collide() {
    world.step(STEP)
    deckTime += STEP
    for (const {body} of tracks) body.velocity.y = Math.min(.85, body.velocity.y)
    for (const body of world.bodies) {
      if (body.position.y < -1 && body.sleepState !== Body.SLEEPING) body.sleep()
    }
    // Wait out late messengers and teetering leaves, with a hard stop so a
    // spinning pin cannot hold either player on the same turn indefinitely.
    if (deckTime < 1.55) return
    const quiet = ({position, velocity, angularVelocity}) =>
      position.y < -.2 || (velocity.lengthSquared() < .01 && angularVelocity.lengthSquared() < 1)
    const fallen = ({position, quaternion:q}) => position.y < .10 && 1 - 2 * (q.x * q.x + q.z * q.z) < .45
    shot.done = deckTime >= 2.55 || bodies.every(fallen) || bodies.every(quiet)
  }
  return shot
}
