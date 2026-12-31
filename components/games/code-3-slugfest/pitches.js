import {mound} from './field.js'

// A right-hander viewed from behind home. One profile per grip, with stylized
// timings for play. Break is in inches relative to the release line, positive
// toward the glove (+X) and up (+Y). IVB excludes gravity, per Statcast.
// https://baseballsavant.mlb.com/leaderboard/pitch-movement
// https://www.mlb.com/glossary/pitch-types/sweeper
const profiles=[
  // Name             game s mph    HB   IVB  plate x,y (m)  rpm active spin
  ['4-seam fastball',   .76, 98,    -5, 17.5,   -.02, .99, 2380, .96],
  ['Curve',             .94, 79,     8,  -11,    .11, .73, 2610, .72],
  ['Changeup',         1.09, 77,    -9,    8,   -.10, .77, 1660, .81],
  ['Slider',            .84, 88,     6,    1,    .13, .78, 2470, .29],
  ['Slurve',            .90, 82,    11,   -6,    .15, .72, 2570, .64],
  ['Sweeper',           .93, 80,    15,   .5,    .20, .81, 2530, .73],
  ['2-seam fastball',   .79, 95,   -15,    9,   -.15, .83, 2210, .91],
  ['12–6 curve',       1.13, 74,     0,  -15,      0, .68, 2730,   1],
  ['Circle change',    1.05, 78,   -17,    4,   -.19, .70, 1790, .93],
]
export const arsenal=profiles.map(([name,time,mph])=>[name,time,mph])
export const pitches=arsenal.map(p=>p[0])
export const pitchKeys=['a','b','x','slider','slurve','sweeper','twoSeam','twelveSix','circle']

// Pitcher's throwing hand at frame .72, with the mound and cleat offsets.
const hand=[mound[0]-.45*.8,.24+.023+2.1*.8,mound[1]+.52*.8]
// A pitch sheds roughly a tenth of its release speed on the way to the plate.
// https://baseball.physics.illinois.edu/Denver.html
const drag=.1
export function pitchSeconds(kind,extraMph=0){
  return -hand[2]/((arsenal[kind][2]+extraMph)*.44704*(1-drag/2))
}

const flights=profiles.map(([,,mph,hb,ivb,x,y,rpm,active])=>{
  // For a pitch moving toward +Z, spin crossed with velocity produces
  // (omega.y, -omega.x). The gyro component spins along the flight line.
  const rate=rpm*Math.PI/30, transverse=rate*active/Math.hypot(hb,ivb)
  const spin=[-ivb*transverse,hb*transverse,rate*Math.sqrt(1-active*active)]
  return {x,y,mph,run:hb*.0254,lift:ivb*.0254,spin}
})
export const pitchSpin=kind=>flights[kind].spin

// The scaled right-handed bat crosses X=0 at .82m, angled down .122 rad.
// Follow the ball across the barrel instead of translating the whole batter.
export function pitchBatOffset(kind){
  const {x,y}=flights[kind]
  return y-(.82-.123*x)
}

export function pitchPoint(kind,u,extraMph=0){
  const {x,y,mph,run,lift}=flights[kind]
  const seconds=pitchSeconds(kind,extraMph)
  // Integrate constant deceleration along the aim line and accumulated
  // deflection over physical flight time. The aim compensates for break so
  // the ball enters its own part of the zone without a last-frame snap.
  const t=Math.max(0,Math.min(1.065,u))
  const q=t*(1-drag*t/2)/(1-drag/2)
  const bend=t*t-q
  const scale=mph/(mph+extraMph)
  const drop=.5*9.81*seconds*seconds-lift*scale
  return [hand[0]+(x-hand[0])*q+run*scale*bend,
          hand[1]+(y-hand[1])*q-drop*bend,
          hand[2]*(1-q)]
}

export function pickPitch(){
  // Favor the fastball and keep change-of-speed pitches in the rotation.
  const slot=Math.floor(Math.random()*13)
  return slot<arsenal.length?slot:[0,0,1,3][slot-arsenal.length]
}
