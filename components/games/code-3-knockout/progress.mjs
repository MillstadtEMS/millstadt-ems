// A cleared stop keeps its best star rating. A completed team can replay
// from stop one while keeping those stars and its title belt.
export function progress(data={}) {
  const routes={}
  for(const team of ['police','fire'])for(const level of ['rookie','classic','pro']){
    const key=team+'-'+level, route=data?.[key]
    const stars=Array.from({length:6},(_,i)=>{
      const value=route?.stars?.[i]
      return Number.isInteger(value)&&value>=1&&value<=3?value:0
    })
    const next=route?.next
    routes[key]={stars,next:Number.isInteger(next)&&next>0&&next<6&&stars.slice(0,next).every(Boolean)?next:0}
  }
  return routes
}
export function award(b,route){
  const rank=b.cpu.id
  const stars=b.winner!=='player'?0:1+Number(b.counters>=3)+Number(b.bestCombo>=5)
  if(stars&&route){
    route.stars[rank]=Math.max(stars,route.stars[rank])
    if(route.next===rank)route.next=(rank+1)%6
  }
  return stars
}
