// Movies and Epi Route have their own soundtracks.
const excluded = new Set(["admin", "api", "board", "inventory", "lounge", "truckcheck", "ten-eight", "offline", "weather-test", "movies", "epi-route"]);

export function allowsWinterRoom(pathname: string) {
  return !excluded.has(pathname.split("/")[1] ?? "");
}
