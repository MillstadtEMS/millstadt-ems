// Tuffy Mueth Field. Derived distances in meters from the District 39
// Village Park survey, with home at the origin and first base on the right.
// Local axes are +u along third and +v along first.
const k=Math.SQRT1_2
export const local=(u,v)=>[(v-u)*k,-(v+u)*k]
export const bags=[[0,0],local(0,23.95),local(23.95,23.95),local(23.95,0),[0,0]]
export const mound=local(11.57,11.68)
export const fence=[[24.02,-11.27],[92.52,-11.27],[95.52,-8.17],[95.52,72.33],[75.52,92.33],[ -7.48,92.33],[-12.06,87.33],[-11.98,72.83]]
export const lights=[[96.62,57.25],[96.62,19.07],[55.42,-10.55],[25.18,-10.77],[60.86,93.43],[22.17,93.43],[-12.61,52.92],[-11.83,29.66],[-12.78,1.86],[-3.35,-10.75]]
export function wallDistance(angle){
  const u=Math.cos(angle+Math.PI/4),v=Math.sin(angle+Math.PI/4)
  return Math.min(95.52/u,92.33/v,167.85/(u+v))
}
