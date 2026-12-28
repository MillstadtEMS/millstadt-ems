import "server-only";
import { unstable_cache } from "next/cache";
import * as XLSX from "xlsx";

export type Point = { period: string; value: number | null };
export type Indicator = { id: string; name: string; unit: string; cadence: "monthly"|"bimonthly"|"weekly"; source: string; checked: string; status: "Available"|"Stale"|"Unavailable"|"Unknown"; points: Point[]; latest: Point|null; yoy: number|null };
export const blsSeries=[
 {id:"APU0200702111",name:"Midwest white bread",unit:"USD / lb",cadence:"monthly",source:"https://data.bls.gov/timeseries/APU0200702111"},
 {id:"APU0200709112",name:"Midwest whole milk",unit:"USD / gallon",cadence:"monthly",source:"https://data.bls.gov/timeseries/APU0200709112"},
 {id:"CUURS24BSA0",name:"St. Louis CPI-U · all items",unit:"Index (not dollars)",cadence:"bimonthly",source:"https://data.bls.gov/timeseries/CUURS24BSA0"},
 {id:"CUUR0000SA0",name:"U.S. CPI-U · all items",unit:"Index (not dollars)",cadence:"monthly",source:"https://data.bls.gov/timeseries/CUUR0000SA0"},
 {id:"APU0000709112",name:"U.S. whole milk · national average",unit:"USD / gallon",cadence:"monthly",source:"https://data.bls.gov/timeseries/APU0000709112"},
] as const;
const fuelSeries=[
 {id:"EMM_EPMR_PTE_R20_DPG",name:"Midwest regular gasoline",unit:"USD / gallon",cadence:"weekly",source:"https://www.eia.gov/dnav/pet/hist/LeafHandler.ashx?n=PET&s=EMM_EPMR_PTE_R20_DPG&f=W"},
 {id:"EMD_EPD2D_PTE_R20_DPG",name:"Midwest on-highway diesel",unit:"USD / gallon",cadence:"weekly",source:"https://www.eia.gov/dnav/pet/hist/LeafHandler.ashx?n=PET&s=EMD_EPD2D_PTE_R20_DPG&f=W"}
] as const;
type Definition=Pick<Indicator,"id"|"name"|"unit"|"cadence"|"source">;
const DAY=86400000;
export function priorPeriod(period:string,cadence:Indicator["cadence"]):string{
 if(cadence!=="weekly")return String(Number(period.slice(0,4))-1)+period.slice(4);
 const d=new Date(period+"T12:00:00Z");d.setUTCDate(d.getUTCDate()-364);return d.toISOString().slice(0,10);
}
export function summarize(def:Definition,points:Point[],checked:string,failed=false):Indicator{
 const sorted=[...points].sort((a,b)=>a.period.localeCompare(b.period));
 const latest=sorted.filter(p=>p.value!==null).at(-1)??null;
 const before=latest?sorted.find(p=>p.period===priorPeriod(latest.period,def.cadence)):null;
 const yoy=latest?.value!=null&&before?.value!=null&&before.value>0?(latest.value/before.value-1)*100:null;
 const time=latest?Date.parse(latest.period.length===7?latest.period+"-01":latest.period):NaN;
 const age=Date.parse(checked)-time;
 const limit=def.cadence==="weekly"?21:def.cadence==="bimonthly"?120:90;
 return {...def,checked,points:sorted,latest,yoy,status:failed?"Unavailable":!latest?"Unknown":age>limit*DAY?"Stale":"Available"};
}
export function parseBls(input:unknown,checked:string):Indicator[]{
 const root=input as {status?:string;Results?:{series?:unknown[]}};
 if(root?.status!=="REQUEST_SUCCEEDED"||!Array.isArray(root.Results?.series))return blsSeries.map(d=>summarize(d,[],checked,true));
 return blsSeries.map(def=>{
   const s=root.Results!.series!.find(s=>s&&typeof s==="object"&&(s as {seriesID?:unknown}).seriesID===def.id) as {data?:unknown[]}|undefined;
   if(!Array.isArray(s?.data))return summarize(def,[],checked);
   const vals=new Map<string,Point>();
   for(const row of s.data){
     if(!row||typeof row!=="object")continue;
     const r=row as Record<string,unknown>;
     if(!/^\d{4}$/.test(String(r.year))||!/^M(0[1-9]|1[0-2])$/.test(String(r.period)))continue;
     const period=String(r.year)+"-"+String(r.period).slice(1);
     if(period>checked.slice(0,7))continue;
     const value=typeof r.value==="string"&&/^\d+(\.\d+)?$/.test(r.value)&&Number(r.value)>0?Number(r.value):null;
     vals.set(period,{period,value});
   }
   return summarize(def,[...vals.values()],checked);
 });
}
const fetchBls=unstable_cache(async()=>{
 const checked=new Date().toISOString();const year=Number(checked.slice(0,4));
 try{
   const response=await fetch("https://api.bls.gov/publicAPI/v2/timeseries/data/",{method:"POST",headers:{"content-type":"application/json",accept:"application/json","user-agent":"MillstadtEMS strategic planning/1.0 (https://www.millstadtems.org)"},body:JSON.stringify({seriesid:blsSeries.map(d=>d.id),startyear:String(year-2),endyear:String(year)}),cache:"no-store",redirect:"error",signal:AbortSignal.timeout(30000)});
   if(!response.ok)throw Error("Source unavailable");
   return parseBls(await response.json(),checked);
 }catch{return blsSeries.map(d=>summarize(d,[],checked,true));}
},["strategic-bls-v2"],{revalidate:604800});
export function parseFuel(def:Definition,bytes:ArrayBuffer,checked:string):Indicator{
 if(bytes.byteLength>2000000)throw Error("Fuel file size");
 const book=XLSX.read(bytes,{type:"array",cellDates:true});const sheet=book.Sheets["Data 1"];
 if(!sheet)throw Error("Missing fuel data");
 const rows=XLSX.utils.sheet_to_json<unknown[]>(sheet,{header:1,raw:true});
 if(rows[1]?.[1]!==def.id)throw Error("Wrong EIA series");
 const map=new Map<string,Point>();
 for(const row of rows){
  if(!(row[0] instanceof Date)||!Number.isFinite(row[0].getTime()))continue;
  const period=row[0].toISOString().slice(0,10);
  if(period>checked.slice(0,10))continue;
  const value=typeof row[1]==="number"&&Number.isFinite(row[1])&&row[1]>0?row[1]:null;
  map.set(period,{period,value});
 }
 const pts=[...map.values()].sort((a,b)=>a.period.localeCompare(b.period)).slice(-117);
 return summarize(def,pts,checked);
}
const fetchFuel=unstable_cache(async()=>{
 const checked=new Date().toISOString();
 return Promise.all(fuelSeries.map(async def=>{
   try{
    const r=await fetch("https://www.eia.gov/dnav/pet/hist_xls/"+def.id+"w.xls",{cache:"no-store",redirect:"error",signal:AbortSignal.timeout(15000)});
    if(!r.ok)throw Error("Fuel unavailable");
    return parseFuel(def,await r.arrayBuffer(),checked);
   }catch{return summarize(def,[],checked,true);}
 }));
},["strategic-eia-v1"],{revalidate:86400});
export type Notice={title:string;date:string;kind:string;url:string};
export const fetchRules=unstable_cache(async():Promise<{checked:string;status:"Available"|"Unavailable";notices:Notice[]}>=>{
 const checked=new Date().toISOString();
 try{
   const params=new URLSearchParams({"conditions[agencies][]":"centers-for-medicare-medicaid-services","conditions[term]":"ambulance","conditions[publication_date][lte]":checked.slice(0,10),per_page:"12",order:"newest"});
   const r=await fetch("https://www.federalregister.gov/api/v1/documents.json?"+params,{cache:"no-store",redirect:"error",signal:AbortSignal.timeout(15000)});
   if(!r.ok)throw Error("Rules unavailable");
   const data=await r.json();if(!Array.isArray(data.results))throw Error("Invalid rules");
   const notices:Notice[]=data.results.flatMap((v:Record<string,unknown>)=>{
     if(typeof v.html_url!=="string"||!v.html_url.startsWith("https://www.federalregister.gov/documents/")||typeof v.title!=="string"||typeof v.publication_date!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(v.publication_date)||v.publication_date>checked.slice(0,10))return [];
     return [{title:v.title.slice(0,240),date:v.publication_date,kind:typeof v.type==="string"?v.type.slice(0,40):"Unknown",url:v.html_url}];
   });
   return {checked,status:"Available",notices};
 }catch{return {checked,status:"Unavailable",notices:[]};}
},["strategic-fr-v1"],{revalidate:86400});
export async function loadIndicators(){return (await Promise.all([fetchBls(),fetchFuel()])).flat();}

const steoSource="https://www.eia.gov/outlooks/steo/xls/STEO_m.xlsx";
const forecastDefs=[
 {id:"MGRARP2_$",sheet:"4ctab",table:/^Table 4c\.\s+U\.S\. Regional Gasoline Prices and Inventories$/,label:"PADD 2",name:"Midwest (PADD 2) regular gasoline"},
 {id:"DSRTUUS_$",sheet:"2tab",table:/^Table 2\.\s+Energy Prices$/,label:"On-highway Diesel Fuel",name:"U.S. on-highway diesel"}
] as const;
const months=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
export type FuelForecast={checked:string;vintage:string|null;status:"Available"|"Stale"|"Unavailable";source:string;series:{id:string;name:string;points:Point[]}[]};
function unavailableForecast(checked:string):FuelForecast{return {checked,vintage:null,status:"Unavailable",source:steoSource,series:[]};}
export function parseFuelForecast(bytes:ArrayBuffer,checked:string):FuelForecast{
 if(bytes.byteLength>3000000)throw Error("STEO file size");
 const book=XLSX.read(bytes,{type:"array"});
 const series:FuelForecast["series"]=[];
 let vintage:string|null=null;
 for(const def of forecastDefs){
  const sheet=book.Sheets[def.sheet];if(!sheet)throw Error("Missing STEO table");
  const rows=XLSX.utils.sheet_to_json<unknown[]>(sheet,{header:1,raw:true});
  if(typeof rows[0]?.[1]!=="string"||!def.table.test(rows[0][1].trim()))throw Error("Wrong STEO table");
  const title=rows[1]?.[1];if(typeof title!=="string")throw Error("Missing STEO vintage");
  const match=title.match(/^U\.S\. Energy Information Administration\s+\|\s+Short-Term Energy Outlook\s+-\s+([A-Za-z]+) (\d{4})$/);
  const month=match?months.indexOf(match[1].slice(0,3)):-1;
  if(!match||month<0)throw Error("Invalid STEO vintage");
  const period=match[2]+"-"+String(month+1).padStart(2,"0");
  if(period>checked.slice(0,7)||(vintage!==null&&period!==vintage))throw Error("Conflicting STEO vintage");
  vintage=period;
  const matches=rows.filter(r=>r[0]===def.id);
  if(matches.length!==1||matches[0][1]!==def.label)throw Error("Wrong STEO forecast series");
  const r=matches[0];let year:number|null=null;let prevMonth=-1;const points:Point[]=[];
  for(let i=2;i<(rows[3]?.length??0);i++){
    const y=rows[2]?.[i];
    const m=months.indexOf(String(rows[3][i]));
    if(m<0)continue;
    if(typeof y==="number"&&Number.isInteger(y)&&y>=2000&&y<=2100){if(m!==0)throw Error("Invalid year heading");year=y;prevMonth=-1;}
    if(year===null||m!==prevMonth+1)throw Error("Invalid month sequence");prevMonth=m;
    const p=String(year)+"-"+String(m+1).padStart(2,"0");
    // Never infer historical/estimated months from font shading: only full future calendar
    // months following BOTH report vintage and observation date are forecast tiles.
    if(p<=period||p<=checked.slice(0,7))continue;
    const val=r[i];points.push({period:p,value:typeof val==="number"&&Number.isFinite(val)&&val>0?val:null});
  }
  if(!points.some(p=>p.value!==null))throw Error("Empty future forecast");
  series.push({id:def.id,name:def.name,points});
 }
 if(!vintage)return unavailableForecast(checked);
 const age=(Number(checked.slice(0,4))-Number(vintage.slice(0,4)))*12+Number(checked.slice(5,7))-Number(vintage.slice(5,7));
 return {checked,vintage,status:age>1?"Stale":"Available",source:steoSource,series};
}
export const fetchFuelForecast=unstable_cache(async():Promise<FuelForecast>=>{
 const checked=new Date().toISOString();
 try{
  const r=await fetch(steoSource,{cache:"no-store",redirect:"error",signal:AbortSignal.timeout(20000)});
  if(!r.ok)throw Error("STEO unavailable");
  return parseFuelForecast(await r.arrayBuffer(),checked);
 }catch{return unavailableForecast(checked);}
},["strategic-steo-v1"],{revalidate:86400});
