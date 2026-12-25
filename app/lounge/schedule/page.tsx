import { redirect } from "next/navigation";
import { currentEmployee } from "@/lib/lounge/auth";
import { getEmployee } from "@/lib/lounge/employees";
import LoungeShell from "@/components/lounge/LoungeShell";
import ScheduleClient from "@/components/lounge/ScheduleClient";
export const dynamic="force-dynamic";
export const metadata={title:"Published Schedule",robots:"noindex,nofollow"};
export default async function SchedulePage(){
  const session=await currentEmployee();
  if(!session || !session.isActive || session.mustChangePassword)redirect("/lounge/login");
  const emp=await getEmployee(session.id);
  const me={firstName:session.firstName,lastName:session.lastName,certification:emp?.certification??null,photoUrl:emp?.photoUrl??null,isAdmin:session.isAdmin};
  return <LoungeShell me={me}><ScheduleClient/></LoungeShell>;
}
