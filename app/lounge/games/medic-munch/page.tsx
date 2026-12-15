import { redirect } from "next/navigation";
import { currentEmployee } from "@/lib/lounge/auth";
import { getEmployee } from "@/lib/lounge/employees";
import LoungeShell from "@/components/lounge/LoungeShell";
import MedicMunch from "@/components/lounge/games/medic-munch/MedicMunch";

import { fullTitle } from "@/lib/lounge/games/medic-munch/copy";

export const metadata = { title: fullTitle };
export const dynamic = "force-dynamic";

export default async function GamePage() {
  const session = await currentEmployee();
  if (!session) redirect("/lounge/login");
  const row = await getEmployee(session.id);
  const me = {
    firstName: session.firstName,
    lastName: session.lastName,
    certification: row?.certification ?? null,
    photoUrl: row?.photoUrl ?? null,
    isAdmin: session.isAdmin,
  };
  return (
    <LoungeShell me={me}>
      <MedicMunch key={session.id} owner={session.id} firstName={me.firstName} isAdmin={me.isAdmin} />
    </LoungeShell>
  );
}
