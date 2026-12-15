import { act, type Patient } from "@/lib/lounge/games/lead-ii/patient";

/** Use the same disarm path as an operator. A shock already delivered stays
 * in the timeline, as do treatments in progress. Never toggle an idle bank. */
export function disarmOnPause(patient: Patient) {
  return patient.charge === "off" ? patient : act(patient, "charge");
}

/** No focus, pageshow or visibility handler may resume the simulation. */
export function onInterruption(stop: () => void, host: EventTarget = window,
  page: EventTarget & { hidden: boolean } = document) {
  const hidden = () => { if (page.hidden) stop(); };
  const events = ["blur", "pagehide", "lead-ii-audio-interruption"];
  for (const name of events) host.addEventListener(name, stop);
  page.addEventListener("visibilitychange", hidden);
  page.addEventListener("freeze", stop);
  return () => {
    for (const name of events) host.removeEventListener(name, stop);
    page.removeEventListener("visibilitychange", hidden);
    page.removeEventListener("freeze", stop);
  };
}
