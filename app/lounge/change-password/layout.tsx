import { redirect } from "next/navigation";
import { currentEmployeeForPasswordChange } from "@/lib/lounge/auth";

export default async function PasswordChangeLayout({ children }: { children: React.ReactNode }) {
  if (!(await currentEmployeeForPasswordChange())) redirect("/lounge/login");
  return children;
}
