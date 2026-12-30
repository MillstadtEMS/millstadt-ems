import { notFound, redirect } from "next/navigation";
import { currentEmployee } from "@/lib/lounge/auth";
import { getForm } from "@/lib/lounge/forms/db";
import { employeeCanReadForm } from "@/lib/lounge/forms/employee-access";

export default async function EmployeeFormLayout({
  children, params,
}: { children: React.ReactNode; params: Promise<{ id: string }> }) {
  const employee = await currentEmployee();
  if (!employee) redirect("/lounge/login");
  const { id } = await params;
  const form = await getForm(id);
  if (!form || !employeeCanReadForm(form, employee.id)) notFound();
  return children;
}
