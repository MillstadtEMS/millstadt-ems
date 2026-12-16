"use client";

import { useEffect, useRef } from "react";

export default function RaceFrame() {
  const frame = useRef<HTMLIFrameElement>(null);

  // A cached game can finish loading before hydration attaches the load handler.
  useEffect(() => {
    frame.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div
      className="fixed inset-0 h-dvh overflow-hidden bg-[#061638]"
      style={{
        padding: "env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)",
      }}
    >
      <iframe
        ref={frame}
        src="/games/kart-rush/index.html"
        title="Millstadt Kart Rush"
        className="block h-full w-full border-0"
        allow="gamepad; fullscreen; accelerometer; gyroscope"
        onLoad={(event) => event.currentTarget.focus({ preventScroll: true })}
      />
    </div>
  );
}
