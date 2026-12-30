"use client";

import interior from "@/components/site/Interior.module.css";
import Image from "next/image";
import MonthlyDocuments from "@/app/commercial-club/MonthlyDocuments";
import SectionDivider from "@/components/SectionDivider";

export default function SeniorCenterPage() {
  return (
    <>
      {/* ── Hero photos ── */}
      <section className="relative overflow-hidden">
        <div className="grid grid-cols-2 min-h-[235px] sm:min-h-[300px] lg:min-h-[380px]">
          <div className="relative min-h-[200px]">
            <Image src="/images/senior-center-1.jpg" alt="Millstadt Senior Center" fill className="object-cover" loading="eager" sizes="(max-width: 768px) 100vw, 50vw" />
            <div className="absolute inset-0 bg-[#040d1a]/30" />
          </div>
          <div className="relative min-h-[200px]">
            <Image src="/images/senior-center-2.jpg" alt="Millstadt Senior Center" fill className="object-cover" sizes="(max-width: 768px) 100vw, 50vw" />
            <div className="absolute inset-0 bg-[#040d1a]/30" />
          </div>
          {/* Title overlay */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="text-center px-3">
              <div className="inline-block bg-[#040d1a]/90 rounded-md px-4 sm:px-8 py-3 sm:py-6 border border-white/20">
                <h1 className="text-2xl sm:text-4xl md:text-5xl font-extrabold leading-tight tracking-tight">
                  <span className="text-[#f0b429]">Millstadt</span>
                  <br />
                  <span className="text-white">Senior Center</span>
                </h1>
              </div>
            </div>
          </div>
        </div>
      </section>

      <SectionDivider />

      {/* ── Documents ── */}
      <section className={`${interior.band} bg-[#040d1a]`}>
        <div className="wrap">

          <MonthlyDocuments source="senior-center" />
        </div>
      </section>
      </>
  );
}
