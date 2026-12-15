"use client";

import { Printer } from "lucide-react";

export default function PrintPageButton({ label = "Print guide" }: { label?: string }) {
  return (
    <button type="button" onClick={() => window.print()} className="print-hide club-btn">
      <Printer size={19} aria-hidden /> {label}
    </button>
  );
}
