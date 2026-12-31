// Right-handed release as viewed from behind the plate. Units are metres and
// slowed arcade seconds, with a radar reading for the unscaled pitch.
export const arsenal=[
  // Name              time  mph   run    arc   late   spin axis
  ['4-seam fastball',  .76,   98,   .07,   .02,  .18,   .02],
  ['Curve',            .94,   79,  -.51,   .57,  .39,  2.58],
  ['Changeup',        1.09,   77,   .17,   .24,  .34,   .42],
  ['Slider',           .84,   88,  -.54,   .09,  .79,  1.99],
  ['Slurve',           .90,   82,  -.71,   .38,  .59,  2.32],
  ['Sweeper',          .93,   80, -1.02,   .14,  .63,  1.71],
  ['2-seam fastball',  .79,   95,   .47,   .14,  .72,   .83],
  ['12–6 curve',      1.02,   74,   .00,   .78,  .53,  Math.PI],
  ['Circle change',   1.05,   78,   .58,   .34,  .81,  1.04],
]
export const pitches=arsenal.map(p=>p[0])
export const pitchKeys=['a','b','x','slider','slurve','sweeper','twoSeam','twelveSix','circle']
export function pitchPoint(kind,u){
  const [,,,run,arc,late]=arsenal[kind]
  // Every pitch travels from the same hand to the same contact point.
  // The late-break term advances the bend toward the batter.
  const f=Math.min(1,Math.max(0,u)),bend=4*f*(1-f)*(1+late*(2*f-1))
  return [-.28*(1-u)+run*bend,1.94-1.12*u*u+arc*bend,16.02*(u-1)]
}
export function pickPitch(){
  // Favor the fastball and keep change-of-speed pitches in the rotation.
  const slot=Math.floor(Math.random()*13)
  return slot<arsenal.length?slot:[0,0,1,3][slot-arsenal.length]
}
