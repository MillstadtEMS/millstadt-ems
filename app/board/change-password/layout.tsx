import { redirect } from "next/navigation";
import { currentBoardUserForPasswordChange } from "@/lib/board/auth";

export default async function PasswordChangeLayout({ children }: { children: React.ReactNode }) {
  if (!(await currentBoardUserForPasswordChange())) redirect("/board/login");
  return children;
}
