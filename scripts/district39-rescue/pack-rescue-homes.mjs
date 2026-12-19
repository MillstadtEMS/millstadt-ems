// Build the compact practice catalog from the complete game map classification.
// Usage: node pack-rescue-homes.mjs path/to/places-map.json 593e617c > rescue-homes.mjs
import { readFileSync } from "node:fs";
import { getRescueAnchors } from "../../public/games/district39-rescue/rescue-map.mjs";
const [src, build] = process.argv.slice(2);
if (!src || !/^[0-9a-z_-]{1,64}$/i.test(build ?? ""))
  throw Error("Expected classified map JSON and a game build ID");
const { homes } = getRescueAnchors(JSON.parse(readFileSync(src)));
if (!homes.length) throw Error("No classified homes found");
const buffer = Buffer.alloc(homes.length * 14),
  names = [];
for (const [i, h] of homes.entries()) {
  const off = i * 14;
  const id = Number(h.id.slice(5));
  if (!Number.isSafeInteger(id) || id < 0 || id > 65535) throw Error("Expected integer game IDs");
  const label = h.label.replace(/^Residence near /, "");
  let name = names.indexOf(label);
  if (name < 0) name = names.push(label) - 1;
  buffer.writeUInt16LE(id, off);
  buffer.writeIntLE(Math.round(h.x * 100), off + 2, 3);
  buffer.writeIntLE(Math.round(h.z * 100), off + 5, 3);
  buffer.writeUInt16LE(name, off + 12);
  const packed = (d) => Math.min(127, Math.max(-127, Math.round(d * 4)));
  const dimension = (d) => Math.min(255, Math.max(0, Math.round((d ?? 0) * 4)));
  buffer.writeInt8(packed((h.entry?.x ?? h.x) - h.x), off + 8);
  buffer.writeInt8(packed((h.entry?.z ?? h.z) - h.z), off + 9);
  buffer.writeUInt8(dimension(h.width), off + 10);
  buffer.writeUInt8(dimension(h.depth), off + 11);
}
console.log(`// In-game practice coordinates from District 39 ${build}. Simulation only.
// © OpenStreetMap contributors · ODbL 1.0 · https://www.openstreetmap.org/copyright
// Regenerate with pack-rescue-homes.mjs. Use runtime classification for live maps.
export const HOME_BUILD=${JSON.stringify(build)};
const streets=${JSON.stringify(names)};
const packed=${JSON.stringify(buffer.toString("base64"))};
let cache;
export function getPracticeHomes(){
  if(cache)return cache;
  const bytes=Uint8Array.from(atob(packed),v=>v.charCodeAt(0)),data=new DataView(bytes.buffer);
  const coordinate=i=>((bytes[i]|bytes[i+1]<<8|bytes[i+2]<<16)<<8>>8)/100;
  const homes=[];
  for(let o=0;o<bytes.length;o+=14){
    const id="home-"+data.getUint16(o,true),x=coordinate(o+2),z=coordinate(o+5);
    const street=streets[data.getUint16(o+12,true)];
    const label=street==="District residence"?street:"Residence near "+street;
    const entry=Object.freeze({x:x+data.getInt8(o+8)/4,z:z+data.getInt8(o+9)/4});
    homes.push(Object.freeze({id,x,z,label,entry,width:bytes[o+10]/4,depth:bytes[o+11]/4}));
  }
  cache=Object.freeze(homes);return cache;
}`);
