import { redirect } from "next/navigation";
import { namedEmployee } from "@/lib/inventory/m3935";
import OpenWalkthrough from "./OpenWalkthrough";

export async function walkthroughEntry(
  employee: Parameters<typeof namedEmployee>[0],
  availability: () => Promise<{ viewer: boolean }>,
) {
  // Only the Lounge cookie establishes identity. Never forward incoming parameters.
  if (!employee) redirect("/lounge/login?next=%2Flounge%2Fm3935");
  const eligible = namedEmployee(employee);
  const ready = eligible && (await availability()).viewer;

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-6 py-16">
      <p className="text-sm font-semibold tracking-wide text-amber-300">Millstadt EMS · Employee Lounge</p>
      <h1 className="mt-3 text-3xl font-bold text-white">M3935 walkthrough</h1>
      {ready ? (
        <OpenWalkthrough />
      ) : (
        <>
          <p className="mt-4 leading-relaxed text-slate-200" role="status">
            {eligible
              ? "The private walkthrough is unavailable. Try again or ask a supervisor to check the M3935 viewer installation."
              : "Use your individual employee account. If you’re already signed in, ask a supervisor to check your name and employee profile."}
          </p>
          <a className="mt-6 rounded-xl bg-amber-300 px-5 py-3 text-center font-semibold text-slate-950"
            href={eligible ? "/lounge/m3935" : "/lounge/login?next=%2Flounge%2Fm3935"}>
            {eligible ? "Try again" : "Sign in with another account"}
          </a>
        </>
      )}
      <a className="mt-5 py-3 text-center text-slate-200 underline underline-offset-4" href="/lounge">
        Back to Employee Lounge
      </a>
    </main>
  );
}
