"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { getHoliday, type Holiday } from "@/lib/seasonal/holiday";
import { useWinterTheme } from "@/lib/seasonal/useWinterTheme";

const Greeting = dynamic(() => import("./HolidayGreeting"), { ssr: false });

export default function HolidayOverlay() {
  const winter = useWinterTheme();
  const [holiday, setHoliday] = useState<Holiday | null>(null);
  useEffect(() => {
    // Local date is consulted after hydration so cached HTML is safe year-round.
    const frame = requestAnimationFrame(() => setHoliday(getHoliday(new Date())));
    return () => cancelAnimationFrame(frame);
  }, []);
  if (!holiday || (holiday.style === "snow" && !winter)) return null;
  return <Greeting holiday={holiday} />;
}
