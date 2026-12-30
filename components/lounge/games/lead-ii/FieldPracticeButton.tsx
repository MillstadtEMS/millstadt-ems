'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { monitorPractice } from './field/monitor-practice.mjs';
import './field/monitor-practice.css';

// Keep the device bundle off the initial load and release all timers on route changes.
export default function FieldPracticeButton({ children, className }: { children: ReactNode; className?: string }) {
  const pending = useRef(false);
  const current = useRef<ReturnType<typeof monitorPractice>>(undefined);
  const [failed, setFailed] = useState(false);
  useEffect(() => () => { current.current?.close(); }, []);

  return (
    <button type="button" className={className} aria-haspopup="dialog" onClick={async event => {
      const button = event.currentTarget;
      if (pending.current) return;
      pending.current = true;
      setFailed(false);
      try {
        const { monitorPractice } = await import('./field/monitor-practice.mjs');
        if (button.isConnected) current.current = monitorPractice(button.ownerDocument);
      } catch {
        if (button.isConnected) setFailed(true);
      } finally {
        pending.current = false;
      }
    }}>
      {failed ? <strong role="alert">Field monitor unavailable. Tap to retry.</strong> : children}
    </button>
  );
}
