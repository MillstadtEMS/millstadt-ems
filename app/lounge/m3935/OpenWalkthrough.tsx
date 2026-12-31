"use client";

import { useEffect, useRef } from "react";

const viewer = "/inventory/m3935/viewer/index.html";

export default function OpenWalkthrough() {
  // Start a new first-party navigation from the Lounge. An HTTP redirect from
  // another site can retain Sec-Fetch-Site: cross-site and fail the viewer guard.
  const opened = useRef(false);
  useEffect(() => {
    if (opened.current) return;
    opened.current = true;
    window.location.replace(viewer);
  }, []);

  return (
    <>
      <p className="mt-4 text-slate-200" role="status">Opening the truck…</p>
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- The viewer route serves standalone HTML and requires a full document navigation. */}
      <a className="mt-6 rounded-xl bg-amber-300 px-5 py-3 text-center font-semibold text-slate-950"
        href={viewer} referrerPolicy="no-referrer">
        Open walkthrough
      </a>
    </>
  );
}
