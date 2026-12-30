// IDs are shared by the LAN host, match renderer and saved unlocks.
// Keep the original three slots stable even when the menu puts gyms first.
export const courts = [
  'Station 39',
  'Night watch',
  'Heat wave',
  'Millstadt Panthers',
  'St. James',
  'Belleville West',
];
export const defaultCourt = 3;

export function isGym(index) {
  return Number.isInteger(index) && index >= 3 && index <= 5;
}

export function unlockedCourts(data = {}) {
  return [true, data.dunk === true, data.fire === true, true, true, true];
}
