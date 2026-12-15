// /movies plays its own trailer, so the soundtrack stays out of its way there.
const excluded = new Set(["admin", "api", "board", "inventory", "lounge", "truckcheck", "ten-eight", "offline", "weather-test", "movies"]);

export function allowsWinterRoom(pathname: string) {
  return !excluded.has(pathname.split("/")[1] ?? "");
}
