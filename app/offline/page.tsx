import interior from "@/components/site/Interior.module.css";
import type { Metadata } from "next";
import Link from "next/link";
import { WifiOff } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  openGraph: null,
  twitter: null,
  title: "Offline",
  robots: { index: false, follow: false },
};

export default function OfflinePage() {
  return (
    <section className="grid place-items-center min-h-[55svh] bg-[#040d1a] px-5 py-8 sm:py-14 text-white">
      <div className="mx-auto max-w-xl text-center">
        <WifiOff aria-hidden="true" className="mx-auto h-12 w-12 text-[#f0b429]" strokeWidth={1.75} />
        <h1 className="mt-5 text-3xl font-extrabold text-balance tracking-tight">No Internet Connection</h1>
        <p className="mt-4 text-base leading-relaxed text-slate-300">
          This page was not available in the offline copy. Previously loaded public pages may still open from the site menu.
        </p>
        <Link
          href="/"
          className={`${interior.action} mt-8`}
        >
          Return Home
        </Link>
      </div>
    </section>
  );
}
