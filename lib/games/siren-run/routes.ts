export const moonRoute = 3;
export const moonMultiplier = 5;
export const routes = [
  { name: "Water Tower Way", level: "Easy", time: "Day" },
  { name: "Orchard Hills", level: "Sport", time: "Sunset" },
  { name: "Route 158", level: "Expert", time: "Midnight" },
  { name: "Millstadt Moon", level: "Low gravity", time: moonMultiplier + "× stars" },
] as const;

function ease(amount: number) {
  const t = Math.min(1, Math.max(0, amount));
  return t * t * (3 - 2 * t);
}

// All runs on a route share the same contours. Compose smooth waves at
// different scales so the suspension, art and scattered objects agree.
export function terrain(route: number) {
  if (route === moonRoute) {
    // Round crater rims provide a run-up before each long, low-gravity arc.
    return (x: number) => {
      if (x < 5) return 0;
      const rim = Math.sin(0.173 * x + 0.8 * Math.sin(x * 0.06) - 1.25);
      const craters = Math.sin(x * 0.081) + 0.62 * Math.sin(0.28 * x + 0.4);
      return ease((x - 5) / 16) * ((1.55 + ease(x / 350)) * rim + craters + 0.25 * rim ** 3);
    };
  }
  const phase = route * 1.97;
  return (x: number) => {
    if (x < 3) return 0;
    const gradual = ease((x - 35) / 150);
    const late = ease((x - 180) / 500);
    const wave = x * (0.24 + route * 0.007) + phase + 0.95 * Math.sin(0.053 * x);
    const ridge = Math.sin(x * 0.077 + phase - 1.1) + 0.55 * Math.sin(x * 0.137 + 1.8);
    const amp = 1.03 + 0.3 * route + 0.55 * gradual + late * 0.52;
    const rolls = amp * (Math.sin(wave) + 0.14 * Math.cos(2 * wave + phase));
    const bumps = (0.16 * route + 0.31 * late) * Math.sin(0.51 * x + 0.7 * Math.sin(0.23 * x));
    return ease((x - 3) / 14) * (rolls + (1.6 + gradual + late * 0.8 + route * 0.51) * ridge + bumps);
  };
}
