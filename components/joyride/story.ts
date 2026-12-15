// The film is sampled in seconds. Nothing in the scene runs on a second clock:
// pause, reduced-motion stepping, seeking and replay all give the same pose.
export const DURATION = 35.7;
export const cast = [6, 2, 5, 1, 3, 4] as const;
export const exits = [7.55, 8.35, 9.18, 10.02, 10.84, 12.58] as const;
export const lines = [
  { start: .25, end: 2.3, by: "Crew", id: -1, text: "One more lap!" },
  { start: 2.55, end: 4.85, by: "Officer", id: 0, text: "3935! Pull over!" },
  { start: 5.1, end: 7.1, by: "Mylie", id: 6, text: "Was I speeding?" },
  { start: 7.35, end: 10.3, by: "Officer", id: 0, text: "How many of you are in there?" },
  { start: 10.65, end: 12.34, by: "Braeden", id: 1, text: "That’s everybody!" },
  { start: 12.83, end: 14.8, by: "Medical director", id: 4, text: "I was supervising!" },
  { start: 15.07, end: 17.4, by: "Officer", id: 0, text: "All six of you. On the curb." },
  { start: 17.72, end: 19.84, by: "Kalista", id: 3, text: "Is that a tow truck?" },
  { start: 20.1, end: 22.54, by: "Gabby", id: 5, text: "But we’re on the nice list!" },
  { start: 22.75, end: 25.58, by: "Officer", id: 0, text: "So’s the ambulance. It gets a ride." },
  { start: 26.12, end: 30.26, by: "Crew", id: -1, text: "HEY! GIVE US OUR AMBULANCE BACK!" },
  { start: 30.49, end: 33.6, by: "Dylan", id: 2, text: "THE COOKIES ARE IN THERE!" },
] as const;
export const lineAt = (t: number) => lines.find(line => line.start <= t && t < line.end);
export const phase = (t: number, a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)));
export function ease(t: number, a: number, b: number) {
  const p = phase(t, a, b);
  return p * p * (3 - 2 * p);
}
export const mix = (a: number, b: number, u: number) => a + (b - a) * u;
// Accelerate from rest then coast. Integrating velocity keeps the tires and
// passing street furniture moving in the same frame of reference.
export function travel(t: number, speed: number, ramp: number) {
  return t <= 0 ? 0 : speed * (t < ramp ? t * t / (2 * ramp) : t - ramp / 2);
}

export function traffic(t: number) {
  const braking = travel(4.55 - t, 218, 1.68);
  const departing = travel(t - 24.6, 352, 2.25);
  const patrol = travel(4.85 - t, 250, 1.3) - travel(t - 25.52, 358, 1.86);
  const lift = ease(t, 21.15, 22.48);
  const ambo = 365 + braking - departing;
  const tow = 15 - 477 * (1 - ease(t, 17.38, 20.05)) - departing;
  const police = 846 + patrol;
  const door = Math.max(
    ease(t, 4.93, 5.34) - ease(t, 5.93, 6.3),
    ease(t, 22.96, 23.48) - ease(t, 24.64, 25.05),
  );
  return { ambo, tow, police, lift, door, departing, braking,
    hook: ease(t, 20.06, 20.92) - .84 * lift,
    camera: .73 * braking - travel(t - 24.64, 344, 2.34) + travel(t - 31.35, 344, 1.15),
  };
}

// Follow a parabola through the air. Tighter tuck means less rotational
// inertia, so the middle of a flip is always quicker than the open ends.
export function somersault(u: number, direction: 1 | -1) {
  const tuck = ease(u, .03, .37) - ease(u, .62, .95);
  const turn = u - .68 * Math.sin(2 * Math.PI * u) / (2 * Math.PI);
  return { angle: direction * 360 * turn, tuck, lift: 4 * u * (1 - u) };
}

export const seat = (i: number) => 242 + i * 108;
export const startRunning = (i: number) => 26.85 + (5 - i) * .08;
export function runner(t: number, i: number) {
  const elapsed = t - startRunning(i);
  // The crew first scrambles toward the street. The camera then tracks the
  // tow for four seconds before it stops to let the last straggler pass.
  const distance = travel(elapsed, 250 + i * 1.7, 1.2);
  const x = seat(i) - distance;
  return { x, step: distance / (24 + i * .65), elapsed };
}
