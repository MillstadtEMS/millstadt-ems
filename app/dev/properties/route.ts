import { randomBytes, scrypt, createHash, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { isSameOriginRequest, readBoundedJson } from "@/lib/security/http";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { sql } from "@/lib/neon";
import { screen } from "./view";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
const headers = {
  "Cache-Control": "private, no-store, max-age=0",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Cross-Origin-Resource-Policy": "same-origin",
  "Referrer-Policy": "no-referrer",
};
const cookie = "__Host-d39-directory";
const seconds = 4 * 60 * 60;
const options = { httpOnly: true, sameSite: "strict" as const, secure: true, path: "/" };
const hash = (x:string) => createHash("sha256").update(x).digest("hex");
const nonce = () => randomBytes(32).toString("base64url");
const json = (body:unknown,status=200) => NextResponse.json(body,{status,headers});
const reject = () => json({error:"Sign-in required. Check your credentials or use your private setup link for first access."},401);
const unavailable = () => json({error:"Directory unavailable. Try again later."},503);
const me = (req:NextRequest) => hash(req.cookies.get(cookie)?.value || "");
const text = (x:unknown) => typeof x==="string" ? x : "";
async function signed(req: NextRequest) {
  if (!req.cookies.has(cookie)) return false;
  const s=sql();
  const result=await s`select 1 from d39_private.account where session_digest=${me(req)} and invitation is null and expires>now()`;
  return result.length===1;
}
function derive(password:string, salt:string) {
  return new Promise<Buffer>((resolve,rejectKey)=>scrypt(password,Buffer.from(salt,"hex"),64,
    {N:131072,r:8,p:1,maxmem:192*1024*1024},(err,b)=>err?rejectKey(err):resolve(b)));
}
function hostAllowed(req:NextRequest) {
  return !process.env.VERCEL || (process.env.VERCEL_ENV==="production" && req.headers.get("host")==="www.millstadtems.org");
}
export async function GET(req:NextRequest) {
  if(!hostAllowed(req))return new Response(null,{status:404,headers});
  const id=req.nextUrl.searchParams.get("photo");
  if(id!==null){
    try{
      if(!await signed(req))return reject();
      if(!/^[a-f0-9]{24}$/.test(id))return json({error:"Invalid image."},400);
      const s=sql();
      const [photo]=await s`select encode(image,'base64') as bytes from d39_private.photos where id=${id}`;
      if(!photo)return json({error:"Image unavailable."},404);
      return new Response(new Uint8Array(Buffer.from(photo.bytes,"base64")),{headers:{...headers,"Content-Type":"image/webp"}});
    }catch{return unavailable()}
  }
  const key=nonce();
  const policy="default-src 'none'; script-src 'nonce-"+key+"'; style-src 'nonce-"+key+"'; img-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'";
  return new Response(screen.replace("<script>",'<script nonce="'+key+'">').replace("<style>",'<style nonce="'+key+'">'),
    {headers:{...headers,"Content-Type":"text/html; charset=utf-8","Content-Security-Policy":policy}});
}

type Body = Record<string,unknown>;
async function credentials(req:NextRequest,b:Body){
  const action=b.action, first=action==="activate", change=action==="change";
  const rate=await checkRateLimit(req,"d39-directory-login",{limit:9,windowMs:300000,blockMs:300000});
  if(!rate.allowed)return json({error:"Please wait five minutes before trying again."},429);
  const s=sql();
  const name=text(b.username).trim().toLowerCase();
  const [user]=change
    ? await s`select * from d39_private.account where session_digest=${me(req)} and expires>now() and invitation is null`
    : await s`select * from d39_private.account where username=${name}`;
  if(!user || !text(b.password) || text(b.password).length>256)return reject();
  if(first){
    if(!user.invitation || !text(b.token) || hash(text(b.token))!==user.invitation || new Date(user.deadline).getTime()<=Date.now())return reject();
  }else if(user.invitation)return reject();
  const current=await derive(text(b.password),user.salt);
  if(!timingSafeEqual(current,Buffer.from(user.verifier,"hex")))return reject();
  const next=text(b.newPassword);
  if(first || change){
    if(next.trim().length<14 || next.length>256 || next===b.password || next.toLowerCase()===user.username)
      return json({error:"Use a different password of 14 to 256 characters."},400);
  }
  const salt=first||change?randomBytes(32).toString("hex"):user.salt;
  const verifier=first||change?(await derive(next,salt)).toString("hex"):user.verifier;
  const session=nonce();
  // Compare-and-set consumes the invitation, rotates the session and invalidates older browsers.
  const rows=await s`update d39_private.account set verifier=${verifier},salt=${salt},invitation=null,deadline=null,
    session_digest=${hash(session)},expires=now()+interval '4 hours'
    where username=${user.username} and verifier=${user.verifier}
    and (invitation is not distinct from ${user.invitation}::text) and (deadline is null or deadline>now())
    and (not ${change} or (session_digest=${me(req)} and expires>now())) returning username`;
  if(rows.length!==1)return reject();
  const res=json({ok:true,signedIn:true});
  res.cookies.set(cookie,session,{...options,maxAge:seconds});
  return res;
}

const sceneStatuses = new Set(["Review","Preserved","Added exterior","Updated exterior","Other site"]);
async function search(b:Body) {
  const scene=b.mode==="parcels" ? "" : text(b.scene);
  if(scene && !sceneStatuses.has(scene))return json({error:"Unknown scenery status."},400);
  const s=sql(),query=text(b.q).trim().slice(0,120).toLowerCase().replace(/[%_\\]/g,"");
  const term=query.match(/^[\d.-]{13,16}$/)?query.replace(/\D/g,""):query;
  const match="%"+term+"%";
  const offset=Math.max(0,Math.min(20000,Math.floor(Number(b.offset)||0)));
  const [snapshot]=await s`select value from d39_private.settings where name='gis'`;
  const rows=b.mode==="parcels" ?
    await s`select 'P'||r.pin as id, concat_ws(', ',r.data->>'SITEADR1',r.data->>'SITEADR2') as address,
    r.data->>'PARCELID' as pin, r.data->>'OWNER' as owner,f.tax,
    exists(select 1 from d39_private.points a where a.pin=r.pin and jsonb_array_length(a.data->'photos')>0) as photo,
    count(*) over() as total from d39_private.roll r left join d39_private.facts f using(pin) where r.current_record
    and concat_ws(' ',r.pin,r.data->>'PARCELID',r.data->>'SITEADR1',r.data->>'SITEADR2',r.data->>'OWNER') ilike ${match}
    order by r.pin limit 25 offset ${offset}` :
    await s`select a.id,a.address,r.data->>'PARCELID' as pin,r.data->>'OWNER' as owner,f.tax,
    jsonb_array_length(a.data->'photos')>0 as photo, a.data #>> '{scene,fields,0,1}' as scene, count(*) over() as total
    from d39_private.points a left join d39_private.roll r on a.pin=r.pin and r.current_record
    left join d39_private.facts f on f.pin=r.pin where concat_ws(' ',a.id,a.address,a.alt,r.pin,r.data->>'PARCELID',r.data->>'OWNER') ilike ${match}
    and (${scene}::text='' or a.data #>> '{scene,fields,0,1}'=${scene})
    order by a.id limit 25 offset ${offset}`;
  return json({items:rows,total:Number(rows[0]?.total||0),asOf:snapshot?.value.date,
    taxAsOf:"2025 billed · Oct 1, 2026"+(snapshot?.value.notice?" · "+snapshot.value.notice:"")});
}
function cash(n:unknown){
  if(n===undefined || n===null)return "";
  return Number(n).toLocaleString("en-US",{style:"currency",currency:"USD",maximumFractionDigits:0});
}
async function record(id:string){
  if(!/^(?:A\d{4}|P\d{11})$/.test(id))return json({error:"Invalid record."},400);
  const s=sql(), isPoint=id[0]==="A";
  const [point]=isPoint?await s`select * from d39_private.points where id=${id}`:[];
  if(isPoint && !point)return json({error:"Address no longer available."},404);
  const pin=isPoint?point.pin:id.slice(1);
  const [row]=pin?await s`select r.data,f.sections,f.links,r.refreshed from d39_private.roll r
    left join d39_private.facts f using(pin) where r.pin=${pin} and r.current_record`:[];
  if(!row&&!point)return json({error:"Parcel no longer available."},404);
  const a=row?.data||{};
  const address=point?.address || [a.SITEADR1,a.SITEADR2].filter(Boolean).join(", ");
  const points=point?[point]:await s`select address,data from d39_private.points where pin=${pin} order by id`;
  const groups=[],links=[],photos=[];
  for (const p of points) {
    for(const photo of p.data.photos)photos.push({...photo,caption:point?photo.caption:p.address+" · "+photo.caption});
    const scene=p.data.scene;
    if(scene){
      groups.push({title:"District 39 game house"+(points.length>1?" · "+p.address:""),fields:scene.fields});
      if(Number.isSafeInteger(scene.building) && scene.building>=0){
        links.push(["View in DEV flight"+(points.length>1?" · "+p.address:""),"https://www.millstadtems.org/dev#house="+scene.building]);
      }
      if(scene.listing && /^https:\/\//.test(scene.listing))links.push(["Exterior reference",scene.listing]);
    }
    links.push(...p.data.links);
  }
  if(point)groups.push({title:"Address and evidence",fields:point.data.fields});
  else if(points.length)groups.push({title:"Addresses on this parcel",fields:points.map((p,i)=>["Address "+(i+1),p.address])});
  if(row){
    const join=(keys:string[])=>keys.map(k=>a[k]).filter(Boolean).join(" ");
    const values=[
      ["GIS date",new Date(row.refreshed).toISOString().slice(0,10)],["Roll year",a.PARYEAR],["Parcel site",join(["SITEADR1","SITEADR2"])],
      ["Owner mail",join(["ADDRESS","ADDRESS2","CITYST","ZIPCODE"])],["Township",a.TWPNAME],["Subdivision",a.SUBDIV],
      ["Neighborhood",a.NEIGHBORHOOD_DESCRIPTION],["Class",a.CLASS],["Tax code",a.TCACODE],["Tax acres",a.TOTACRE],["Map acres",a.Acreage],
      ["Total assessed",cash(a.TOTAMT)],["Land",cash(a.LANDVAL)],["Building",cash(a.BLDGVAL)],["Farm home",cash(a.FARMHOME)],
      ["Farmland",cash(a.FARMLAND)],["Farm dwelling",cash(a.FARMDWEL)],["Farm building",cash(a.FARMBLDG)],
      ["Land use",a.LANDUSE],["County status",a.STATUS],["Recorded site name",a.SITENAME],
      ["College district",a.EC_NAME],["Elementary district",a.EE_NAME],["High school district",a.EH_NAME],
      ["Fire district",a.FD_NAME],["Library district",a.LY_NAME],["County tax district",a.C_NAME],
      ["Road district",a.TTR_NAME],["Township district",a.TT_NAME],["Subdivision code",a.SUBDIVNUM],
      ["Neighborhood code",a.NEIGHBORHOOD_CODE],["Document",a.DOCUMENT_NUMBER1],["Legal description",join(["LEGAL1","LEGAL2","LEGAL3","LEGAL4"])],
      ["Boundary",a.edge?"Address in district. Check parcel boundary.":""]
    ];
    groups.push({title:"County parcel and assessment",fields:values.filter(x=>x[1]!=null&&x[1]!=="")},...row.sections||[]);
    links.unshift(["County property search","https://stclairil.devnetwedge.com/"],["2025 parcel record","https://stclairil.devnetwedge.com/parcel/view/"+pin+"/2025"],...row.links||[]);
    if(!row.sections?.length)groups.push({title:"Tax history",fields:[["No bill matched","Check the county record for current information."]]});
  } else groups.push({title:"Parcel review",fields:[["Unresolved","No current parcel could be confirmed."]]});
  return json({address,pin:a.PARCELID,owner:a.OWNER,groups,links,photos});
}

export async function POST(req:NextRequest){
  if(!hostAllowed(req))return new Response(null,{status:404,headers});
  if(!isSameOriginRequest(req) || !req.headers.get("origin"))return json({error:"Same-origin request required."},403);
  if(req.headers.get("content-type")?.split(";")[0].trim().toLowerCase()!=="application/json")return json({error:"Expected JSON."},415);
  try{
    const parsed=await readBoundedJson(req,4096);
    if(!parsed.ok || !parsed.value || typeof parsed.value!=="object")return json({error:"Invalid request."},400);
    const b=parsed.value as Body;
    if(["activate","login","change"].includes(text(b.action)))return await credentials(req,b);
    if(b.action==="status")return json({ok:true,signedIn:await signed(req)});
    if(b.action==="logout"){
      const s=sql();
      await s`update d39_private.account set session_digest=null,expires=null where session_digest=${me(req)}`;
      const res=json({ok:true,signedIn:false});res.cookies.set(cookie,"",{...options,maxAge:0});return res;
    }
    if(!await signed(req))return reject();
    if(b.action==="map"){
      const s=sql();
      const [payload]=await s`select value from d39_private.settings where name='geometry-v1'`;
      if(!payload)return unavailable();
      return json(payload.value);
    }
    if(b.action==="search")return await search(b);
    if(b.action==="record")return await record(text(b.id));
    return json({error:"Unknown operation."},400);
  }catch{return unavailable()}
}
