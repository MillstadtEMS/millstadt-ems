import { checklist } from "@/lib/inventory/m3935";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
async function handle(request: Request, context: {params: Promise<{file:string}>}) {
  const {file} = await context.params;
  return checklist(request, /^[a-z.]+$/.test(file) ? file : "");
}
export {handle as GET, handle as POST};
