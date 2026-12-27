import { currentEmployee } from "@/lib/lounge/auth";
import { practiceRegister } from "@/lib/lounge/kelari-rx/register";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  return practiceRegister(await currentEmployee());
}
