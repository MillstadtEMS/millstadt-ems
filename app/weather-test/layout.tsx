import type { Metadata } from "next";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";

export const metadata: Metadata = { openGraph: null, twitter: null };

export default function WeatherTestLayout({ children }: { children: ReactNode }) {
  // Do not render simulated alerts while a production browser waits to hydrate.
  if (process.env.NODE_ENV === "production") redirect("/weather");
  return children;
}
