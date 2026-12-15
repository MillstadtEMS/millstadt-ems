import { restore, type Game } from "@/lib/lounge/games/medic-munch/engine";
import type { Person } from "@/lib/lounge/games/medic-munch/rules";

export type Score = { runId:string; score:number; level:number; heldBy:Person; eaten:number; durationMs:number };
export type Row = Pick<Score, "score"|"level"|"heldBy"> & { name:string; me:boolean; realName?:string; playerId?:string };
export type Board = { scores:Row[]; myBest:number; myName:string|null; suggestion:string };
export type Period = "week" | "all";
export type Run = { game:Game; id:string };
export type Reply = { ok?:boolean; name?:string; suggestion?:string; error?:"limited"|"name"|"auth"|"invalid"|"unavailable" };

const base = "/api/lounge/games/medic-munch/";
export async function leaderboard(owner:string, period:Period):Promise<Board|null> {
  try {
    const res=await fetch(base+"leaderboard?level="+period,{cache:"no-store",headers:{"x-munch-owner":owner}});
    if(res.status===403) location.reload();
    if(res.ok) return await res.json();
  } catch { /* Remain playable offline. */ }
  return null;
}
export async function post(owner:string, payload:Score|{name:string}|{reset:string}):Promise<Reply> {
  try {
    const res=await fetch(base+("runId" in payload?"score":"name"),{
      method:"POST", headers:{"Content-Type":"application/json"},
      body:JSON.stringify({...payload,owner}), keepalive:true,
    });
    const result=await res.json();
    if(res.ok && result.ok || !res.ok && result.error) return result;
  } catch { /* Retain the original ID across timeouts and retries. */ }
  return {error:"unavailable"};
}

// Only one replaceable run per employee. Finished summaries have independent
// keys, so an older retry cannot overwrite a newer result in a different tab.
export class Locker {
  private memory = new Map<string,string>();
  private root:string;
  private draining?:Promise<Reply>;
  failed = false;
  constructor(readonly owner:string) {
    this.root="medic-munch:v1:"+encodeURIComponent(owner)+":";
  }
  get(key:string) {
    try { if(!this.failed) return localStorage.getItem(this.root+key); }
    catch { this.failed=true; }
    return this.memory.get(key)??null;
  }
  set(key:string,value:string|null) {
    if(value===null) this.memory.delete(key);
    else this.memory.set(key,value);
    try {
      if(value===null) localStorage.removeItem(this.root+key);
      else localStorage.setItem(this.root+key,value);
    } catch { this.failed=true; }
  }
  snapshot():Run|null {
    const raw=this.get("shift");
    if(!raw) return null;
    try {
      const {game,id}=JSON.parse(raw);
      const validated=restore(JSON.stringify(game));
      if(validated && typeof id==="string" && validated.phase!=="over") return {id,game:validated};
    } catch { /* Older/corrupt saves cannot be replayed. */ }
    return null;
  }
  checkpoint(run:Run) {
    if(run.game.phase!=="over") this.set("shift", JSON.stringify(run));
  }
  finish({id,game}:Run) {
    const {score,level,heldBy,eaten,ticks}=game;
    if(!heldBy || game.phase!=="over") return;
    const summary:Score={runId:id,score,level,heldBy,eaten,durationMs:Math.round(ticks*1000/60)};
    this.set("score:"+id,JSON.stringify(summary));
    this.set("shift",null);
    this.set("best",String(Math.max(score,Number(this.get("best"))||0)));
  }
  pending() {
    const keys=new Set([...this.memory.keys()].filter(k=>k.startsWith("score:")));
    try {
      for(const k of Object.keys(localStorage)) if(k.startsWith(this.root+"score:")) keys.add(k.slice(this.root.length));
    } catch { this.failed=true; }
    return Array.from(keys);
  }
  drain():Promise<Reply> {
    return this.draining ??= this.flush().finally(()=>{this.draining=undefined;});
  }
  private async flush() {
    let result:Reply={ok:true};
    for(const key of this.pending()) {
      const raw=this.get(key);
      if(!raw) continue;
      try {
        const data:Score=JSON.parse(raw);
        const {runId,score,level,durationMs,eaten,heldBy}=data;
        if(key!=="score:"+runId) continue;
        const reply=await post(this.owner,{runId,score,level,durationMs,eaten,heldBy});
        if(reply.ok) this.set(key,null);
        else if(reply.error==="invalid") result=reply;
        else return reply;
      } catch { result={error:"invalid"}; }
    }
    return result;
  }
  async claim():Promise<null|(()=>void)> {
    if(!navigator.locks) return ()=>{};
    return new Promise((resolve,reject)=>{
      navigator.locks.request(this.root,{ifAvailable:true},lock=>{
        if(!lock){resolve(null);return;}
        return new Promise<void>(release=>resolve(release));
      }).catch(reject);
    });
  }
}
