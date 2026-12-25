const assert=require("node:assert/strict");
const test=require("node:test");
const Mod=require("node:module"); const load=Mod._load; Mod._load=function(id,...args){if(id==="server-only")return {};return load.call(this,id,...args)};
const {readPublishedSchedule,sanitizeShifts,scheduleWindow}=require("../lib/lounge/whentowork.ts");
const now=new Date("2026-12-25T02:30:00Z");
const base={SHIFT_ID:"1",PUBLISHED:"Y",FIRST_NAME:"Fake",LAST_NAME:"Medic",POSITION_NAME:"ALS",START_DATE:"12/24/2026",START_TIME:"7:00 PM",END_DATE:"12/25/2026",END_TIME:"7:00 AM",PAY_RATE:"SECRET_PAY",DESCRIPTION:"SECRET_NOTE",EMAIL:"SECRET_CONTACT",W2W_EMPLOYEE_ID:"SECRET_ID"};
test("Central calendar window includes previous 3 days and is bounded",()=>{
 assert.deepEqual(scheduleWindow(now),{from:"2026-12-24",through:"2027-01-06",queryStart:"2026-12-21"});
});
test("strict published-only, overnight and split shift preservation, no confidential fields",()=>{
 const rows=[base,{...base,SHIFT_ID:"2",START_TIME:"1:00 PM",END_DATE:"12/24/2026",END_TIME:"6:00 PM"},{...base,SHIFT_ID:"3",PUBLISHED:"N"},{...base,SHIFT_ID:"4",PUBLISHED:true},{...base,SHIFT_ID:"5",DELETED:"Y"},{...base,SHIFT_ID:"6",START_DATE:"12/01/2026",END_DATE:"12/02/2026"}];
 const out=sanitizeShifts(rows,"2026-12-24","2027-01-06");
 assert.equal(out.length,2);assert.equal(out[1].start,"2026-12-24T19:00");assert.equal(out[1].end,"2026-12-25T07:00");assert.ok(!JSON.stringify(out).includes("SECRET"));
});
test("deleted/unpublished duplicate always wins, absent shifts removed by fresh snapshot",()=>{
 assert.deepEqual(sanitizeShifts([base,{...base,PUBLISHED:"N"}],"2026-12-24","2027-01-06"),[]);
 assert.deepEqual(sanitizeShifts([{...base,DELETED:"Y"},base],"2026-12-24","2027-01-06"),[]);
 assert.deepEqual(sanitizeShifts([],"2026-12-24","2027-01-06"),[]);
});
test("malformed upstream is not an empty available schedule",()=>{
 assert.throws(()=>sanitizeShifts({error:"failure"},"2026-12-24","2027-01-06"));
 assert.throws(()=>sanitizeShifts([{...base,END_DATE:"12/24/2026",END_TIME:"7:00 AM"}],"2026-12-24","2027-01-06"));
});
test("synthetic key appears only in server header; fresh results are not cached",async()=>{
 let count=0;
 const mock=async(url,opts)=>{
   count++;
   assert.equal(url.hostname,"www5.whentowork.com");assert.equal(url.pathname,"/cgi-bin/w2wE.dll/api/AssignedShiftList");
   assert.equal(url.searchParams.get("start_date"),"12/21/2026");assert.equal(url.searchParams.get("end_date"),"01/06/2027");
   assert.ok(!url.href.includes("SYNTHETIC_KEY"));assert.equal(opts.headers.key,"SYNTHETIC_KEY");assert.equal(opts.redirect,"error");assert.equal(opts.cache,"no-store");
   return new Response(JSON.stringify(count===1?[base]:[]));
 };
 const a=await readPublishedSchedule(now,"SYNTHETIC_KEY",mock),b=await readPublishedSchedule(now,"SYNTHETIC_KEY",mock);
 assert.equal(a.status,"available");assert.equal(a.shifts.length,1);assert.equal(b.shifts.length,0);assert.equal(count,2);assert.ok(!JSON.stringify(a).includes("SYNTHETIC_KEY"));
});
test("missing key and source failure never return previous roster",async()=>{
 const no=await readPublishedSchedule(now,"",async()=>{throw Error("must not fetch")});
 const fail=await readPublishedSchedule(now,"SYNTHETIC_KEY",async()=>{throw Error("secret error")});
 assert.equal(no.status,"unconfigured");assert.equal(fail.status,"unavailable");assert.deepEqual(fail.shifts,[]);assert.ok(!JSON.stringify(fail).includes("secret error"));
});
test("actual authenticated route rejects anonymous and inactive then returns only sanitized data",async()=>{
 const Module=require("node:module");const prior=Module._load;let session=null,calls=0;
 Module._load=function(id,...args){
   if(id==="@/lib/lounge/auth")return {currentEmployee:async()=>session};
   if(id==="@/lib/lounge/whentowork")return {readPublishedSchedule:async()=>{calls++;return {status:"available",shifts:[]}}};
   return prior.call(this,id,...args);
 };
 try{
   const get=require("../app/api/lounge/schedule/route.ts").GET;
   assert.equal((await get()).status,401);session={isActive:false,isAdmin:true};assert.equal((await get()).status,401);
   session={isActive:true,mustChangePassword:true};assert.equal((await get()).status,401);assert.equal(calls,0);
   session={isActive:true,isAdmin:false};const r=await get();assert.equal(r.status,200);assert.match(r.headers.get("cache-control"),/private, no-store/);
   session={isActive:true,isAdmin:true};assert.equal((await get()).status,200);assert.equal(calls,2);
 }finally{Module._load=prior;}
});

test("client hides old, unavailable and future-dated schedule snapshots",()=>{
 const {isFreshSchedule}=require("../components/lounge/ScheduleClient.tsx");
 const d={status:"available",checkedAt:now.toISOString(),shifts:[]};
 assert.equal(isFreshSchedule(d,now.getTime()+300000),true);
 assert.equal(isFreshSchedule(d,now.getTime()+600001),false);
 assert.equal(isFreshSchedule(d,now.getTime()-1),false);
 assert.equal(isFreshSchedule({...d,status:"unavailable"},now.getTime()),false);
});
