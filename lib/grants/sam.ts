import "server-only";
import { dateOnly, type Feed } from "./data";

export type Sam={uei:string; name:string; status:string; expires:string|null; purpose:string; updated:string|null};
const object=(x:unknown):x is Record<string,unknown> => !!x && typeof x==="object" && !Array.isArray(x);

export async function loadSam(uei:string|undefined):Promise<Feed<Sam>>{
 const key=process.env.SAM_PUBLIC_API_KEY;
 const checkedAt=new Date().toISOString();
 if(!uei || !key || !/^[A-Z0-9]{12}$/.test(uei)) return {state:"unconfigured",checkedAt,data:[],detail:!uei?"Entity UEI not recorded; do not reuse the nonprofit registration.":"Server SAM public API key or entity UEI not configured correctly. Check the official portal manually."};
 try {
  const url=new URL("https://api.sam.gov/entity-information/v3/entities");
  url.search=new URLSearchParams({ueiSAM:uei,includeSections:"entityRegistration"}).toString();
  // Header only, no API key in URL, cache, error message, rendered data, or logs.
  // If the provider refuses header authentication, fail closed rather than putting the key in a URL.
  const response=await fetch(url,{headers:{"X-Api-Key":key,"Accept":"application/json"},cache:"no-store",redirect:"error",signal:AbortSignal.timeout(12000)});
  if(!response.ok)throw new Error("SAM unavailable");
  const raw:unknown=await response.json();
  if(!object(raw)||!Array.isArray(raw.entityData))throw new Error("SAM payload invalid");
  const safe=(x:unknown)=>typeof x==="string"&&!x.includes(key)?x.slice(0,300):"";
  const data=raw.entityData.filter(object).map(x=>x.entityRegistration).filter(object).filter(x=>x.ueiSAM===uei).map(x=>({uei,name:safe(x.legalBusinessName),status:safe(x.registrationStatus),expires:dateOnly(safe(x.registrationExpirationDate)),purpose:safe(x.purposeOfRegistrationDesc),updated:dateOnly(safe(x.lastUpdateDate))}));
  return {state:"ok",checkedAt,data,detail:"Public entity registration only; no match does not prove inactivity. Verify assistance eligibility separately."};
 }catch{
  return {state:"error",checkedAt,data:[],detail:"SAM source unavailable. No results or compliance conclusions can be inferred. Check the official portal."};
 }
}
