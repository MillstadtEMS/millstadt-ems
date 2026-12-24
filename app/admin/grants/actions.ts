"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { currentAdmin } from "@/lib/admin/auth";
import { parseReview, saveReview } from "@/lib/grants/reviews";

export async function recordReview(form:FormData){
 const admin=await currentAdmin();
 if(!admin) redirect("/lounge/login");
 try { await saveReview(parseReview(form,new Date().toLocaleDateString("en-CA",{timeZone:"America/Chicago"})),admin.id); }
 catch { redirect("/admin/grants?review=error"); }
 revalidatePath("/admin/grants");
 redirect("/admin/grants?review=saved");
}
