"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { getHoliday, type Holiday } from "@/lib/seasonal/holiday";
import { chicagoDateTimeKey } from "@/lib/seasonal/themes";
import { useWinterTheme } from "@/lib/seasonal/useWinterTheme";

const Greeting = dynamic(() => import("./HolidayGreeting"), { ssr: false });
const VisitorGreeting = dynamic(() => import("./holiday/VisitorGreeting"), { ssr: false });

export default function HolidayOverlay() {
  const winter = useWinterTheme();
  const [visit, setVisit] = useState<{ holiday: Holiday; year: number } | null>(null);
  useEffect(() => {
    // Local date is consulted after hydration so cached HTML is safe year-round.
    const frame = requestAnimationFrame(() => {
      const now = new Date();
      const holiday = getHoliday(now);
      if (holiday) setVisit({ holiday, year: Number(chicagoDateTimeKey(now).slice(0, 4)) });
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  if (!visit) return null;
  const { holiday, year } = visit;
  if (holiday.style === "snow") return winter ? <Greeting holiday={holiday} /> : null;
  return <VisitorGreeting holiday={holiday} year={year} />;
}
