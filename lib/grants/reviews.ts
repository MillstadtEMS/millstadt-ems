import { sql } from "@/lib/lounge/db";
import { checks, dateOnly, entityNames } from "./data";
export type Review = {entity:string; checkId:string; status:string; checkedDate:string|null; dueDate:string|null; evidence:string};
// Only predefined, non-sensitive evidence categories can be persisted; no free text.
export const evidenceTypes = {
 "public-record":"Current official public record",
 "portal-confirmation":"Authorized portal confirmation",
 "accepted-report":"Official accepted filing or report",
 "written-confirmation":"Written confirmation from responsible agency",
 "deficiency-notice":"Official deficiency or outstanding requirement",
 "not-applicable-confirmed":"Official non-applicability confirmation",
 "pending-verification":"Pending verification / no reliable record",
} as const;
const allowedEvidence:Record<string,readonly string[]>={
 verified:["public-record","portal-confirmation","accepted-report","written-confirmation"],
 action:["deficiency-notice","pending-verification","written-confirmation","portal-confirmation"],
 "not-applicable":["not-applicable-confirmed","written-confirmation"],
 unverified:["","pending-verification"],
};
let ready=false;
async function schema(){
 if(ready)return;
 await sql()`CREATE TABLE IF NOT EXISTS lounge_grant_reviews (
 entity TEXT NOT NULL, check_id TEXT NOT NULL, status TEXT NOT NULL, checked_date DATE,
 due_date DATE, evidence TEXT NOT NULL DEFAULT '', updated_by TEXT NOT NULL, updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 PRIMARY KEY (entity,check_id))`;
 ready=true;
}
export async function listReviews():Promise<Review[]>{
 await schema();
 const rows=await sql()`SELECT entity,check_id,status,checked_date::text AS checked_date,due_date::text AS due_date,evidence FROM lounge_grant_reviews`;
 return rows.map(r=>{
  const evidence=Object.hasOwn(evidenceTypes,String(r.evidence??""))?String(r.evidence):"";
  const status=String(r.status),checkedDate=dateOnly(r.checked_date);
  const valid=Object.hasOwn(allowedEvidence,status)&&allowedEvidence[status].includes(evidence)&&(status==="unverified"||!!checkedDate);
  return {entity:String(r.entity),checkId:String(r.check_id),status:valid?status:"unverified",checkedDate,dueDate:dateOnly(r.due_date),evidence};
 });
}
export function parseReview(form:FormData,today:string):Review{
 const entity=String(form.get("entity")??""),checkId=String(form.get("check")??""),status=String(form.get("status")??"");
 if(!Object.hasOwn(entityNames,entity)||!checks.some(c=>c.id===checkId)||!["unverified","verified","action","not-applicable"].includes(status))throw new Error("Invalid review");
 const checked=String(form.get("checked")??""),due=String(form.get("due")??""),evidence=String(form.get("evidence")??"").trim();
 const checkedDate=dateOnly(checked),dueDate=dateOnly(due);
 if((checked&&!checkedDate)||(due&&!dueDate)||(checkedDate&&checkedDate>today)||!allowedEvidence[status].includes(evidence)||(status!=="unverified"&&(!checkedDate||!evidence)))throw new Error("Invalid date or evidence");
 return {entity,checkId,status,checkedDate,dueDate,evidence};
}
export async function saveReview(r:Review,employeeId:string){
 await schema();
 await sql()`INSERT INTO lounge_grant_reviews(entity,check_id,status,checked_date,due_date,evidence,updated_by)
 VALUES(${r.entity},${r.checkId},${r.status},${r.checkedDate},${r.dueDate},${r.evidence},${employeeId})
 ON CONFLICT(entity,check_id) DO UPDATE SET status=EXCLUDED.status,checked_date=EXCLUDED.checked_date,
 due_date=EXCLUDED.due_date,evidence=EXCLUDED.evidence,updated_by=EXCLUDED.updated_by,updated_at=NOW()`;
}
