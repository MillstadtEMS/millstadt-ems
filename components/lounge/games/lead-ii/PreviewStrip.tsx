import { useLayoutEffect, useRef } from "react";
import { Heart } from "lucide-react";
import { advance, createPatient } from "@/lib/lounge/games/lead-ii/patient";
import { EcgGrid, Screen } from "./Sweep";
import h from "./Training.module.css";

/** A silent view of the simulator's starting rhythm. Keep the same sampling,
 * calibration, time base and detector as the live console. No active patient
 * session, clock, audio or score is shared with this preview. */
export default function PreviewStrip() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const value = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const el = canvas.current!;
    const screen = new Screen(el, true, undefined, undefined, true);
    const source = advance(createPatient(23), 12);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = true, id = 0, last = 0;
    function draw() {
      const rate = screen.frame(source, {lead:"II", gain:10, frozen:reduced.matches});
      const text = rate == null ? "—" : String(Math.round(rate));
      if (value.current && value.current.textContent !== text) value.current.textContent = text;
    }
    function resize() {
      const box = el.getBoundingClientRect();
      screen.resize(box.width, box.height);
    }
    function frame(t:number) {
      if (!last || t - last >= 30) {
        if (last) source.time += Math.min(t - last, 120) / 1000;
        last = t;
        draw();
      }
      id = requestAnimationFrame(frame);
    }
    function sync() {
      cancelAnimationFrame(id);
      last = 0;
      if (document.hidden || !visible) return;
      resize();
      draw();
      if (!reduced.matches) id = requestAnimationFrame(frame);
    }
    const size = new ResizeObserver(resize);
    const view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    size.observe(el);
    view.observe(el);
    document.addEventListener("visibilitychange", sync);
    reduced.addEventListener("change", sync);
    sync();
    return () => {
      cancelAnimationFrame(id);
      size.disconnect();
      view.disconnect();
      reduced.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);
  return <span className={h.glass} aria-hidden>
    <span className={h.trace}>
      <EcgGrid/>
      <canvas ref={canvas}/>
      <span className={h.scale}><b>II</b>25 mm/s<span>10 mm/mV</span></span>
    </span>
    <span className={h.hr}>
      <span><Heart size={15} fill="currentColor"/> HR</span>
      <b ref={value}>—</b>
      <span>bpm</span>
    </span>
  </span>;
}
