type Contact = {x:number; y:number; target:number|null; lane:number; moved:boolean};

/** A target belongs to a specific finger. Even a drag that returns to its origin stays a drag. */
export function gestures(steer:(by:1|-1)=>void, toss:(id:number)=>void) {
  const fingers=new Map<number, Contact>();
  const threshold=20;
  function move(id:number,x:number,y:number) {
    const f=fingers.get(id);
    if(!f)return;
    if(Math.hypot(x-f.x,y-f.y)>=threshold)f.moved=true;
    while(Math.abs(x-f.lane)>=threshold){
      const dir=x>f.lane?1:-1;
      f.lane+=dir*threshold;
      steer(dir);
    }
  }
  return {
    start(id:number,x:number,y:number,target:number|null){
      fingers.set(id,{x,y,lane:x,target,moved:false});
    },
    move,
    end(id:number,x:number,y:number){
      move(id,x,y);
      const f=fingers.get(id);
      fingers.delete(id);
      if(f && !f.moved && f.target!==null)toss(f.target);
    },
    cancel(id:number){fingers.delete(id)},
    clear(){fingers.clear()},
  };
}
