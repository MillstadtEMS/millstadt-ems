import { axisGame as game, voltageRules as rules, type AxisCase, type Pair } from "./axisClinical";
export const angles = {I:0,II:60,III:120,aVR:-150,aVL:-30,aVF:90};
export function leadGroups(c:AxisCase) {
  const limb:Record<string,Pair>={}, chest:Record<string,Pair>={};
  if(c.limbs){
    const [I,II]=c.limbs;
    const mix=(x:number,y:number):Pair=>[x*I[0]+y*II[0],x*I[1]+y*II[1]];
    Object.assign(limb,{I,II,III:mix(-1,1),aVR:mix(-.5,-.5),aVL:mix(1,-.5),aVF:mix(-.5,1)});
  }
  c.chest?.forEach((p,i)=>{chest["V"+(c.kind==="sum"?[1,5,6][i]:i+1)]=p;});
  return {limb,chest};
}
export const net = ([a,b]:Pair)=>a+b;
export const span = (p:Pair)=>Math.max(0,...p)-Math.min(0,...p);
export function evidence(c:AxisCase) {
  const {limb,chest}=leadGroups(c);
  if(c.kind==="direction"){
    const horizontal=net(limb.I), vertical=(2*net(limb.II)-horizontal)/Math.sqrt(3);
    const value=Math.round(Math.atan2(vertical,horizontal)*180/Math.PI);
    return {value,choice:c.supported!,detail:"Approximate frontal axis "+value+"°.",unit:"°",allow:game.angleAllowance};
  }
  if(c.kind==="span"){
    const max=(g:Record<string,Pair>)=>Math.max(...Object.values(g).map(span));
    const l=max(limb), p=max(chest);
    const index=l<rules.limbBelow?(p<rules.chestBelow?2:0):(p<rules.chestBelow?1:3);
    return {value:c.focus==="limb"?l:p,choice:c.choices[index],detail:"Largest limb span "+l+" mm. Largest chest span "+p+" mm.",unit:" mm",allow:game.mmAllowance};
  }
  const s=-Math.min(...chest.V1), r=Math.max(...chest.V5,...chest.V6), value=s+r;
  return {value,choice:c.choices[value>=rules.sokolowAtLeast?0:1],detail:s+" + "+r+" = "+value+" mm.",unit:" mm",allow:game.mmAllowance};
}
export function axisGrade(c:AxisCase,trial:number,choice:string) {
  const key=evidence(c);
  const diff=Math.abs(trial-key.value);
  const distance=c.kind==="direction"?Math.min(diff,360-diff):diff;
  const measured=Number.isFinite(trial) && distance>=0 && distance<=key.allow && (c.kind!=="direction"||Math.abs(trial)<=180);
  return {measured,interpreted:choice===key.choice,passed:measured && choice===key.choice};
}
