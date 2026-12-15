import Crest from "./Crest";
import Sound from "./Sound";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import s from "./Panel.module.css";

export default function Layer({ title, children, close, wide = false, quit }: {
  title: string; children: ReactNode; close?: () => void; wide?: boolean; quit?: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const element = ref.current!;
    element.showModal();
    element.querySelector<HTMLElement>("[data-dialog-heading]")?.focus({preventScroll:true});
    return () => element.close();
  }, []);
  return <dialog ref={ref} aria-label={title} className={s.modal} data-wide={wide}
    onCancel={e => { e.preventDefault(); e.stopPropagation(); close?.(); }}>
    <div className={s.modalTop}>
      <Crest/>
      <strong data-dialog-heading tabIndex={-1}>{title}</strong>
      <Sound/>
      {quit && <button onClick={quit}>Quit</button>}
      {close && <button onClick={close} aria-label="Close"><X size={19}/></button>}
    </div>
    <div className={s.inner}>{children}</div>
  </dialog>;
}
