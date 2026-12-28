import { NextResponse } from "next/server";
import { currentEmployee } from "@/lib/lounge/auth";
import { readPublishedSchedule } from "@/lib/lounge/whentowork";

export const runtime="nodejs";
export const dynamic="force-dynamic";
const headers={"Cache-Control":"private, no-store, max-age=0","CDN-Cache-Control":"no-store","Vercel-CDN-Cache-Control":"no-store","X-Robots-Tag":"noindex, nofollow, noarchive"};

export async function GET(){
  const me=await currentEmployee();
  if(!me || !me.isActive || me.mustChangePassword) return NextResponse.json({error:"Unauthorized"},{status:401,headers});
  const data=await readPublishedSchedule();
  return NextResponse.json(data,{status:data.status==="unavailable"?503:200,headers});
}
