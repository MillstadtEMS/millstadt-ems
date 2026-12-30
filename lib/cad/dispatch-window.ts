// Both timestamps are absolute instants. A future dispatch is never active,
// including when the local clock repeats an hour after daylight saving time.
export function withinDispatchWindow(dispatched: number, now: number, minutes: number): boolean {
  const elapsed = now - dispatched;
  return elapsed >= 0 && elapsed < minutes * 60_000;
}
