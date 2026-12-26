import { NextResponse } from "next/server";
import { publicHazards } from "@/lib/weather/hazards-server";
export const runtime="nodejs";
export const dynamic="force-dynamic";
// Public official environmental data only; no caller-specific parameters, no private systems.
export async function GET(){
 const data=await publicHazards();
 return NextResponse.json(data,{headers:{"Cache-Control":"no-store, private","X-Content-Type-Options":"nosniff"}});
}
