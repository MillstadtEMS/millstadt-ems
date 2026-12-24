import { sql } from "@/lib/lounge/db";
import { checks, dateOnly, entityNames } from "./data";
export type Review = {entity:string; checkId:string; status:string; checkedDate:string|null; dueDate:string|null; evidence:string};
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
 return rows.map(r=>({entity:String(r.entity),checkId:String(r.check_id),status:String(r.status),checkedDate:dateOnly(r.checked_date),dueDate:dateOnly(r.due_date),evidence:String(r.evidence??"")}));
}
export function parseReview(form:FormData,today:string):Review{
 const entity=String(form.get("entity")??""),checkId=String(form.get("check")??""),status=String(form.get("status")??"");
 if(!Object.hasOwn(entityNames,entity)||!checks.some(c=>c.id===checkId)||!["unverified","verified","action","not-applicable"].includes(status))throw new Error("Invalid review");
 const checked=String(form.get("checked")??""),due=String(form.get("due")??""),evidence=String(form.get("evidence")??"").trim();
 const checkedDate=dateOnly(checked),dueDate=dateOnly(due);
 if((checked&&!checkedDate)||(due&&!dueDate)||(checkedDate&&checkedDate>today)||evidence.length>240||(status!=="unverified"&&(!checkedDate||!evidence)))throw new Error("Invalid date or evidence");
 return {entity,checkId,status,checkedDate,dueDate,evidence};
}
export async function saveReview(r:Review,employeeId:string){
 await schema();
 await sql()`INSERT INTO lounge_grant_reviews(entity,check_id,status,checked_date,due_date,evidence,updated_by)
 VALUES(${r.entity},${r.checkId},${r.status},${r.checkedDate},${r.dueDate},${r.evidence},${employeeId})
 ON CONFLICT(entity,check_id) DO UPDATE SET status=EXCLUDED.status,checked_date=EXCLUDED.checked_date,
 due_date=EXCLUDED.due_date,evidence=EXCLUDED.evidence,updated_by=EXCLUDED.updated_by,updated_at=NOW()`;
}
