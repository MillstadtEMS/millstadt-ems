// Run with node --import tsx scripts/test-time-and-inspection-matrix.ts.
// Counts one input, not every assertion on that input. No live data or network.
import assert from "node:assert/strict";
import { appearanceAt } from "../lib/seasonal/season-clock";
import { chicagoDateTimeKey, type SeasonalThemePublicConfig } from "../lib/seasonal/themes";
import { withinDispatchWindow } from "../lib/cad/dispatch-window";
import { parseDateOnly } from "../lib/station/cad/time";
import { expirationStatus, expirationError, checkPeriod } from "../lib/truckcheck/expiration";
import { scheduledTemplate, validateSchedule } from "../lib/truckcheck/schedule";
import { UNITS } from "../lib/truckcheck/units";

const start = Date.UTC(2026, 0, 1);
const day = 86400000;
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
const pad = (n: number) => String(n).padStart(2,"0");
const failures: Record<string, number> = {};
let total = 0;
function suite(name: string, size: number, run: (i: number) => boolean) {
  let failed = 0;
  for (let i = 0; i < size; i++) {
    if (!run(i)) {
      if (failed < 3) console.error(name, "failed at index", i);
      failed++;
    }
  }
  total += size;
  if (failed) failures[name] = failed;
  console.log(JSON.stringify({name, cases:size, passed:size-failed, failed}));
}

// The annual calendar reference is a list of absolute midnight instants.
// Local clocks independently use the US second March and first November Sundays.
const windows = [2025,2026,2027,2028,2029,2030].map(y => [
  Date.UTC(y,10,18,6), y===2026 ? Date.UTC(2026,11,29,6) : Date.UTC(y+1,0,2,6),
]);
const config: SeasonalThemePublicConfig = {disabled:false, override:null, windows:[], initialTheme:"normal"};
const query = new URLSearchParams();
suite("Chicago display and annual calendar",150000,i=>{
  const t=start+i*900000;
  const date=new Date(t), y=date.getUTCFullYear();
  const spring=Date.UTC(y,2,8+(7-new Date(Date.UTC(y,2,1)).getUTCDay())%7,8);
  const autumn=Date.UTC(y,10,1+(7-new Date(Date.UTC(y,10,1)).getUTCDay())%7,7);
  const local=new Date(t-(t>=spring&&t<autumn?5:6)*3600000);
  const active=windows.some(([from,to])=>t>=from&&t<to);
  return chicagoDateTimeKey(date)===local.toISOString().slice(0,16)
    && appearanceAt(config,query,date)===(active?"winter":"normal");
});
suite("Active dispatch cutoffs and future timestamps",100000,i=>{
  const startMs=start+Math.floor(i/10)*19771000;
  const offset=[-1000,-1,0,1,59999,3600000,7199999,7200000,7200001,14400000][i%10];
  return withinDispatchWindow(startMs,startMs+offset,120)===(i%10>=2&&i%10<=6);
});
// Distinct ISO, numeric and month-name dispatch dates including malformed days,
// February 29 in leap years, and short months.
suite("Station calendar validation",100000,i=>{
  const d=i%34, m=Math.floor(i/34)%12+1, y=2000+Math.floor(i/408)%101;
  const reference=new Date(Date.UTC(y,m-1,d));
  const shape=Math.floor(i/(408*101));
  const sample=[y+"-"+pad(m)+"-"+pad(d),pad(m)+"/"+pad(d)+"/"+y,
    "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ")[m-1]+" "+d+", "+y][shape];
  const actual=parseDateOnly(sample);
  return reference.getUTCMonth()!==m-1 ? actual===null :
    actual?.year===y&&actual?.month===m&&actual?.day===d;
});
suite("Supply expiry, note rules and period rollovers",100000,i=>{
  const base=start+Math.floor(i/50)*day, today=iso(base);
  const offset=[-91,-30,-1,0,1,29,30,31,90,365][i%10];
  const variation=Math.floor(i/10)%5;
  const entry={item:"Fixture",location:"Test",lot:"",quantity:variation===3?0:1,
    expiresOn:iso(base+offset*day),unknown:variation===4,action:variation===1?"":variation===2?"  ":"Recorded"};
  const shouldPass=variation<3&&(variation===0||offset>30);
  const expected=variation===4?"Unknown date":offset<0?"Expired":offset<31?"Due soon":"Current";
  return expirationStatus(entry,today)===expected && (expirationError([entry],today)===null)===shouldPass
    && checkPeriod(today,"quarterly")===today.slice(0,4)+"-Q"+(1+Math.floor(new Date(base).getUTCMonth()/3));
});
const unit=UNITS.find(u=>u.number==="3935")!;
const stock=["Stocked","Low","Missing","Expired","Issue","Not Checked"];
const rows=scheduledTemplate(unit,"monthly").flatMap(c=>c.items)
  .filter(r=>r.itemKey.startsWith("scheduled_monthly_"));
assert.equal(rows.length,9);
const keys=new Set<string>();
suite("Monthly truck check status and note combinations",100000,i=>{
  // Base-six digits enumerate independent findings for seven stock zones.
  let value=Math.floor(i/4);
  const answers=rows.map((r,k)=>{
    const status=k===8?"Verified":k===7?"All In Date":stock[value%6];
    value=Math.floor(value/6);
    return {itemKey:r.itemKey,status,comment:"Follow up"};
  });
  // The fourth variant is a duplicate row. The others use different note states.
  if(i%4===1)answers[0].comment="";
  if(i%4===2)answers[1].comment="  ";
  if(i%4===3)answers.push({...answers[0]});
  const key=answers.map(a=>a.status+"."+a.comment.length).join("/");
  assert(!keys.has(key));keys.add(key);
  const expected=i%4===0||(i%4===1&&answers[0].status==="Stocked")||(i%4===2&&answers[1].status==="Stocked");
  return (validateSchedule(unit,"monthly",answers)===null)===expected;
});
assert.equal(total,550000);
assert.deepEqual(failures,{});
