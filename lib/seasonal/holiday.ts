import { chicagoDateTimeKey } from "./themes";

function nthWeekday(year: number, month: number, weekday: number, nth: number): number {
  // weekday: 0=Sun,1=Mon...6=Sat; nth: 1-indexed
  const first = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const offset = ((weekday - first) + 7) % 7;
  return 1 + offset + (nth - 1) * 7;
}

function lastWeekday(year: number, month: number, weekday: number): number {
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const last = new Date(Date.UTC(year, month - 1, daysInMonth)).getUTCDay();
  return daysInMonth - ((last - weekday + 7) % 7);
}

function easterDate(year: number): { m: number; d: number } {
  const a = year % 19, b = Math.floor(year / 100), c = year % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m2 = Math.floor((a + 11 * h + 22 * l) / 451);
  const mo = Math.floor((h + l - 7 * m2 + 114) / 31);
  const dy = ((h + l - 7 * m2 + 114) % 31) + 1;
  return { m: mo, d: dy };
}

export interface Holiday {
  name: string;
  greeting: string;
  colors: string[];
  style: "confetti" | "fireworks" | "snow" | "tribute";
}

export function getHoliday(date: Date): Holiday | null {
  const [y, m, d] = chicagoDateTimeKey(date).slice(0, 10).split("-").map(Number);

  // Fixed-date holidays
  if (m === 1 && d === 1)   return { name: "New Year's Day",    greeting: "Happy New Year!",         colors: ["#f0b429","#c0c0c0","#ffffff","#ffd700"], style: "fireworks" };
  if (m === 2 && d === 14)  return { name: "Valentine's Day",   greeting: "Happy Valentine's Day!",  colors: ["#e91e63","#f06292","#ff4081","#ffffff"], style: "confetti" };
  if (m === 3 && d === 17)  return { name: "St. Patrick's Day", greeting: "Happy St. Patrick's Day!", colors: ["#2e7d32","#4caf50","#a5d6a7","#f0b429"], style: "confetti" };
  if (m === 7 && d === 4)   return { name: "Independence Day",  greeting: "Happy 4th of July!",      colors: ["#c62828","#ffffff","#1565c0","#f0b429"], style: "fireworks" };
  if (m === 10 && d === 31) return { name: "Halloween",         greeting: "Happy Halloween!",        colors: ["#e65100","#6a1b9a","#212121","#f0b429"], style: "confetti" };
  if (m === 11 && d === 11) return { name: "Veterans Day",      greeting: "Thank you to all who served", colors: ["#f0b429"], style: "tribute" };
  if (m === 12 && d === 25) return { name: "Christmas Day",     greeting: "Merry Christmas!",        colors: ["#c62828","#2e7d32","#f0b429","#ffffff"], style: "snow" };
  if (m === 12 && d === 31) return { name: "New Year's Eve",    greeting: "Happy New Year's Eve!",   colors: ["#f0b429","#c0c0c0","#ffffff","#e91e63"], style: "fireworks" };

  // Calculated holidays
  if (m === 1 && d === nthWeekday(y, 1, 1, 3)) return { name: "Martin Luther King Jr. Day", greeting: "Honoring Dr. Martin Luther King Jr.", colors: ["#f0b429"], style: "tribute" };
  if (m === 2 && d === nthWeekday(y, 2, 1, 3)) return { name: "Presidents' Day",   greeting: "Happy Presidents' Day!",  colors: ["#c62828","#ffffff","#1565c0"], style: "confetti" };
  if (m === 5 && d === nthWeekday(y, 5, 0, 2)) return { name: "Mother's Day",      greeting: "Happy Mother's Day!",     colors: ["#e91e63","#ab47bc","#f48fb1","#ffffff"], style: "confetti" };
  if (m === 5 && d === lastWeekday(y, 5, 1))   return { name: "Memorial Day",      greeting: "Remembering those who gave their lives in service", colors: ["#f0b429"], style: "tribute" };
  if (m === 6 && d === nthWeekday(y, 6, 0, 3)) return { name: "Father's Day",      greeting: "Happy Father's Day!",     colors: ["#1565c0","#0288d1","#f0b429","#ffffff"], style: "confetti" };
  if (m === 9 && d === nthWeekday(y, 9, 1, 1)) return { name: "Labor Day",         greeting: "Happy Labor Day!",        colors: ["#c62828","#ffffff","#1565c0"], style: "confetti" };
  if (m === 10 && d === nthWeekday(y, 10, 1, 2)) return { name: "Columbus Day",    greeting: "Happy Columbus Day!",     colors: ["#c62828","#ffffff","#1565c0"], style: "confetti" };
  if (m === 11 && d === nthWeekday(y, 11, 4, 4)) return { name: "Thanksgiving",    greeting: "Happy Thanksgiving!",     colors: ["#e65100","#f57c00","#f0b429","#795548","#ffffff"], style: "confetti" };

  // Easter
  const e = easterDate(y);
  if (m === e.m && d === e.d) return { name: "Easter", greeting: "Happy Easter!", colors: ["#ab47bc","#f0b429","#f06292","#66bb6a","#80deea"], style: "confetti" };

  return null;
}
