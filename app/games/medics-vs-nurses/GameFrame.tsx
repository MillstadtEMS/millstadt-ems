"use client";

import { useEffect, useRef } from "react";

export default function GameFrame() {
  const frame = useRef<HTMLIFrameElement>(null);

  // Cover cached loads that finish before hydration attaches the load handler.
  useEffect(() => {
    frame.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div
      className="fixed inset-0 h-dvh overflow-hidden bg-[#102745]"
      style={{
        padding: "env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)",
      }}
    >
      <iframe
        ref={frame}
        title="Medics vs Nurses"
        src="/games/medics-vs-nurses/index.html"
        className="block h-full w-full border-0"
        allow="gamepad; fullscreen"
        onLoad={(event) => event.currentTarget.focus({ preventScroll: true })}
      />
    </div>
  );
}
