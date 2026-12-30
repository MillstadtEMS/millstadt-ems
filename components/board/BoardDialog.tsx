"use client";

import { useEffect, useRef, type KeyboardEvent, type ReactNode } from "react";

/** Mounted only while open. Native modal semantics keep the rest of the portal inert. */
export default function BoardDialog({
  id, label, className, children, onDismiss,
}: {
  id: string;
  label: string;
  className: string;
  children: ReactNode;
  onDismiss: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    const shell = dialog.closest(".board-shell")!;
    const trigger = document.activeElement;
    // A top-layer dialog must never conceal a session renewal prompt.
    const checkSession = () => {
      if (shell.querySelector(".board-session-warning")) dialog.close();
    };
    dialog.showModal();
    dialog.querySelector<HTMLElement>("input,button")?.focus();
    const observer = new MutationObserver(checkSession);
    observer.observe(shell, { childList: true });
    checkSession();
    return () => {
      observer.disconnect();
      dialog.close();
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({ preventScroll: true });
    };
  }, []);

  function cycleFocus(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      onDismiss();
      return;
    }
    if (event.key !== "Tab") return;
    const controls = event.currentTarget.querySelectorAll<HTMLElement>("button:enabled,input:enabled,a[href]");
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey ? document.activeElement === first : document.activeElement === last) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  }

  return (
    <dialog
      ref={ref}
      id={id}
      className={className}
      aria-label={label}
      onKeyDown={cycleFocus}
      onCancel={onDismiss}
      onClose={(event) => { if (!event.currentTarget.open) onDismiss(); }}
      onClick={(event) => {
        // Native backdrops target the dialog itself. Ignore clicks in its padding.
        if (event.target !== event.currentTarget) return;
        const box = event.currentTarget.getBoundingClientRect();
        if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) onDismiss();
      }}
    >
      {children}
    </dialog>
  );
}
