// One screen unit is 1% of the height, capped for displays narrower than 16:9.
export function unitFor(width: number, height: number) {
  return Math.min(height / 100, width * .005625);
}
