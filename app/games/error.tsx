"use client";
import { extra } from "@/components/ems-arcade/copy";
import Link from "next/link";
import Brand from "@/components/ems-arcade/Brand";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div style={{ padding: "20vh 1rem", textAlign: "center" }}>
      <div style={{ width: 84, margin: "auto" }}>
        <Brand />
      </div>
      <p>{extra.lost}</p>
      <button onClick={reset} style={{ padding: 16 }}>
        {extra.retry}
      </button>
      <Link data-snow-own-click="" href="/games">
        {extra.arcade}
      </Link>
    </div>
  );
}
