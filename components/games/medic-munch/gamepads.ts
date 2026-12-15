import type { Dir } from "@/lib/games/medic-munch/maze";
import type { Locker } from "./device";

// The browser exposes the same snapshots for paired and plugged-in devices.
// Keep the reader alive between screens so a held Start can't pause instantly.
export type Pad = Pick<Gamepad, "id" | "index" | "mapping" | "axes" | "buttons" | "connected">;
export type PadStatus = "waiting" | "ready" | "custom" | "lost" | "unavailable";
export type PadUI = { status:PadStatus; step?:number; release?:boolean };
export type PadAction = "confirm" | "start" | "back" | "mute" | "lost";
export type PadInput = { turn?:Dir; action?:PadAction };
type Binding = { button:number } | { axis:number; rest:number; value:number };
type Profile = Binding[];
type Snapshot = { dir?:Dir; buttons:number; arrows?:number };
type Device = Snapshot & { pad:Pad; key:string; profile?:Profile };
type Setup = { device:Device; rest:number[]; bindings:Profile; held?:Binding };

const directions:Dir[] = ["up","right","down","left"];
const dpad = [12,15,13,14];
const blank:PadInput = {};
const down = (pad:Pad, n:number) => Boolean(pad.buttons[n]?.pressed || pad.buttons[n]?.value >= 0.55);

// A local key keeps a custom layout specific to this device model. Never
// include a hardware name or the layout in the score or game snapshot.
function keyFor(pad:Pad) {
  let hash=0;
  for(let i=0;i<pad.id.length;i++) hash=(Math.imul(hash,31)+pad.id.charCodeAt(i))|0;
  return ["controller",hash,pad.mapping,pad.axes.length,pad.buttons.length].join(":");
}

function profileFor(raw:string|null,pad:Pad):Profile|undefined {
  if(!raw) return;
  try {
    const map=JSON.parse(raw);
    if(Array.isArray(map) && map.length===5 && map.every(b=>b && typeof b==="object" &&
      ("button" in b ? Number.isInteger(b.button) && b.button>=0 && b.button<pad.buttons.length :
        Number.isInteger(b.axis) && b.axis>=0 && b.axis<pad.axes.length &&
        Number.isFinite(b.rest) && Number.isFinite(b.value) && Math.abs(b.value-b.rest)>.5))) return map;
  } catch { /* Ignore stale preferences. */ }
}

function strength(pad:Pad,b:Binding) {
  if("button" in b) return down(pad,b.button) ? 1 : 0;
  const v=pad.axes[b.axis];
  // Some POV hats encode every direction on one axis and rest outside ±1.
  if(Math.abs(b.rest)>1.05) return Math.abs(v-b.value)<.1 ? 1 : 0;
  // Opposing bindings often share one axis. Only its active side contributes,
  // otherwise subtracting the opposite direction doubles even slight drift.
  return Math.max(0,(v-b.rest)*Math.sign(b.value-b.rest));
}

function stick(x:number,y:number,last?:Dir):Dir|undefined {
  const horizontal=x<0?"left":"right";
  const vertical=y<0?"up":"down";
  const ax=Math.abs(x), ay=Math.abs(y);
  // A lower release threshold and an axis margin avoid drift and rapid flips
  // when a thumb crosses a diagonal on the way into a corner.
  if(last===horizontal && ax>=.28 && ay<ax+.14) return last;
  if(last===vertical && ay>=.28 && ax<ay+.14) return last;
  if(Math.max(ax,ay)<.45) return;
  return ax>ay ? horizontal : vertical;
}

function sample(pad:Pad,previous:Snapshot,profile?:Profile):Snapshot {
  const last=previous.dir;
  if(profile) {
    const x=strength(pad,profile[1])-strength(pad,profile[3]);
    const y=strength(pad,profile[2])-strength(pad,profile[0]);
    return {dir:stick(x,y,last),buttons:strength(pad,profile[4])>.5?1:0};
  }
  // Prefer a newly pressed perpendicular direction. Latch that choice
  // through the diagonal until one of the two buttons is released.
  let dir:Dir|undefined;
  let arrows=0;
  for(let i=0;i<4;i++) {
    if(down(pad,dpad[i]) && !down(pad,dpad[(i+2)%4])) arrows|=1<<i;
  }
  const fresh=arrows & ~(previous.arrows??0);
  if(!fresh && last && (arrows & (1<<directions.indexOf(last)))) dir=last;
  for(let i=0;!dir && i<4;i++) if((fresh||arrows) & (1<<i)) dir=directions[i];
  dir ??= stick(pad.axes[0]??0,pad.axes[1]??0,last);
  if(!dir && pad.mapping==="standard") dir=stick(pad.axes[2]??0,pad.axes[3]??0,last);
  const buttons=(down(pad,0)?1:0)|(down(pad,9)?2:0)|(down(pad,1)?4:0)|(down(pad,2)?8:0);
  return {dir,buttons,arrows};
}

function capture(pad:Pad,rest:number[]):Binding|undefined {
  const button=pad.buttons.findIndex((_,i)=>down(pad,i));
  if(button>=0) return {button};
  let choice:Binding|undefined;
  let best=.65;
  for(let axis=0;axis<rest.length;axis++) {
    const value=pad.axes[axis], distance=Math.abs(value-rest[axis]);
    if(distance>best) { best=distance; choice={axis,rest:rest[axis],value}; }
  }
  return choice;
}

export class Gamepads {
  private devices=new Map<number,Device>();
  private active?:Device;
  private setup?:Setup;
  private previous:PadUI={status:"waiting"};
  private playing=false;
  private reading=true;
  private lost=false;
  private refocus=false;

  constructor(private storage:Pick<Locker,"get"|"set">,private update:(ui:PadUI)=>void) {}

  private notify(status:PadStatus) {
    const step=this.setup?.bindings.length;
    const release=!!this.setup?.held;
    if(status===this.previous.status && step===this.previous.step && release===this.previous.release) return;
    this.previous={status,step,release};
    this.update(this.previous);
  }

  private selected():Device|undefined {
    return this.active ?? this.devices.values().next().value;
  }

  configure() {
    const device=this.selected();
    if(!device) return;
    this.setup={device,rest:Array.from(device.pad.axes),bindings:[]};
    this.notify(device.profile?"custom":"ready");
  }

  cancel(reset=false) {
    const device=this.setup?.device ?? this.selected();
    this.setup=undefined;
    if(!device) return;
    if(reset) {
      device.profile=undefined;
      this.storage.set(device.key,null);
    }
    Object.assign(device,sample(device.pad,device,device.profile));
    this.notify(device.profile?"custom":"ready");
  }

  private learn(setup:Setup) {
    const {device,bindings,rest,held}=setup;
    if(held) {
      if(strength(device.pad,held)>.25 || capture(device.pad,rest)) return;
      setup.held=undefined;
      bindings.push(held);
      if(bindings.length===5) {
        device.profile=bindings;
        this.storage.set(device.key,JSON.stringify(bindings));
        this.cancel();
        return;
      }
    } else {
      const b=capture(device.pad,rest);
      if(!b || bindings.some(other=>strength(device.pad,other)>.5)) return;
      setup.held=b;
    }
    this.notify(device.profile?"custom":"ready");
  }

  blur() { this.refocus=true; }

  poll(playing:boolean):PadInput {
    if(!this.reading) return blank;
    if(document.hidden || !document.hasFocus()) {
      this.blur();
      return blank;
    }
    let pads: (Gamepad|null)[]|undefined;
    try { pads=navigator.getGamepads?.(); }
    catch { /* A browser or embedding policy can deny access. */ }
    if(pads) return this.read(pads,playing);
    this.reading=false;
    const pause=this.active && playing;
    this.setup=undefined;
    this.notify("unavailable");
    return pause?{action:"lost"}:blank;
  }

  // Read a fresh snapshot each frame. Only the last controller actually used
  // can pause a shift on disconnect. Unused pads may come and go freely.
  read(pads:readonly (Pad|null)[],playing:boolean):PadInput {
    const entered=playing && !this.playing;
    this.playing=playing;
    let lost=false;
    for(const [index,device] of this.devices) {
      const pad=pads[index];
      if(pad?.connected && pad.id===device.pad.id) continue;
      this.devices.delete(index);
      if(device===this.active || device===this.setup?.device) {
        this.active=undefined;
        this.setup=undefined;
        this.lost=lost=true;
      }
    }
    let result=blank;
    const ignore=this.refocus;
    this.refocus=false;
    for(const pad of pads) {
      if(!pad?.connected) continue;
      let device=this.devices.get(pad.index);
      if(!device) {
        const key=keyFor(pad);
        device={pad,key,buttons:0,profile:profileFor(this.storage.get(key),pad)};
        this.devices.set(pad.index,device);
        this.lost=false;
      }
      device.pad=pad;
      if(this.setup) continue;
      const state=sample(pad,device,device.profile);
      const pressed=state.buttons & ~device.buttons;
      const turn=state.dir!==device.dir || (entered && this.active===device) ? state.dir : undefined;
      Object.assign(device,state);
      if(ignore || lost || (!turn && !pressed)) continue;
      this.active=device;
      const action=pressed&2?"start":pressed&4?"back":pressed&1?"confirm":pressed&8?"mute":undefined;
      result={action,turn};
    }
    if(this.setup) { this.learn(this.setup); return blank; }
    const device=this.selected();
    this.notify(device ? device.profile?"custom":"ready" : this.lost?"lost":"waiting");
    if(lost && playing) return {action:"lost"};
    return result;
  }
}
