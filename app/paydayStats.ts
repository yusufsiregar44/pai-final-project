// Pure functions for the payday question. Counting only. No React here.

/** One MRT week: passengers Monday to Thursday, and on Friday. */
export type Week = {friday: string; monThu: number[]; fri: number};

const mean = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / xs.length;

/** Average passengers Monday to Thursday of the week. */
export const monThuAverage = (w: Week) => mean(w.monThu);

/** Event E, "Friday wins": Friday has more passengers than the Monday-to-Thursday average. */
export const fridayWins = (w: Week) => w.fri > monThuAverage(w);

const DAY_MS = 86_400_000;

/** Midnight UTC of an ISO date, so the reader's time zone does not matter. */
const utcMs = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
};

/** The ISO date of the 25th in the Monday-to-Sunday week of this Friday, or null if the week has no 25th. */
export const twentyFifthInWeek = (fridayIso: string): string | null => {
  const friday = utcMs(fridayIso);
  for (let k = -4; k <= 2; k++) {
    const day = new Date(friday + k * DAY_MS);
    if (day.getUTCDate() === 25) return day.toISOString().slice(0, 10);
  }
  return null;
};

/**
 * Event F, "payday week": the Monday-to-Sunday week holds the 25th of a month.
 * Monday = Friday − 4 days, Sunday = Friday + 2 days. If the 25th is a Saturday or a Sunday,
 * the Friday just before it counts. The window is 7 days, so every month has exactly one payday week.
 */
export const isPaydayWeek = (fridayIso: string) => twentyFifthInWeek(fridayIso) !== null;

/** True if the text is a real calendar date in the form YYYY-MM-DD (it reads back the same after parsing). */
export const isIsoDate = (iso: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const ms = utcMs(iso);
  return Number.isFinite(ms) && new Date(ms).toISOString().slice(0, 10) === iso;
};

/** The ISO date of the Friday in the Monday-to-Sunday week of a date. Saturday and Sunday give the Friday before. */
export const fridayOfWeek = (iso: string) => {
  const ms = utcMs(iso);
  const daysFromMonday = (new Date(ms).getUTCDay() + 6) % 7;
  return new Date(ms + (4 - daysFromMonday) * DAY_MS).toISOString().slice(0, 10);
};

/** Number of payday weeks among the Fridays from firstFriday to lastFriday. Calendar only, no passenger data. */
export const paydayWeeksBetween = (firstFriday: string, lastFriday: string) => {
  let n = 0;
  for (let t = utcMs(firstFriday); t <= utcMs(lastFriday); t += 7 * DAY_MS) {
    if (isPaydayWeek(new Date(t).toISOString().slice(0, 10))) n++;
  }
  return n;
};

export type Counts = {
  n: number;
  e: number;
  f: number;
  eAndF: number;
  notF: number;
  eAndNotF: number;
  /** P(E) = count(E) ÷ n */
  pE: number;
  /** P(E | F) = count(E and F) ÷ count(F) */
  pEgivenF: number;
  /** P(E | not F) = count(E and not F) ÷ count(not F) */
  pEgivenNotF: number;
};

export function counts(weeks: Week[]): Counts {
  const n = weeks.length;
  const e = weeks.filter(fridayWins).length;
  const payday = weeks.filter(w => isPaydayWeek(w.friday));
  const other = weeks.filter(w => !isPaydayWeek(w.friday));
  const eAndF = payday.filter(fridayWins).length;
  const eAndNotF = other.filter(fridayWins).length;
  return {
    n, e, f: payday.length, eAndF, notF: other.length, eAndNotF,
    pE: e / n, pEgivenF: eAndF / payday.length, pEgivenNotF: eAndNotF / other.length,
  };
}

/** Which weeks to count: all weeks, payday weeks (F) or other weeks (not F). */
export type Group = 'all' | 'payday' | 'other';

/** The count behind the chance for one group: wins ÷ weeks = chance. */
export const groupChance = (c: Counts, group: Group) => ({
  all: {wins: c.e, weeks: c.n, chance: c.pE},
  payday: {wins: c.eAndF, weeks: c.f, chance: c.pEgivenF},
  other: {wins: c.eAndNotF, weeks: c.notF, chance: c.pEgivenNotF},
}[group]);

/** The group a week belongs to, when the reader picks it. */
export const groupOfWeek = (fridayIso: string): Group => (isPaydayWeek(fridayIso) ? 'payday' : 'other');

export type Range = {low: number; high: number};

/**
 * Half the width of the rough 95% range for a chance from a count: 1 ÷ √count.
 * This matches the course slide "95% range ≤ 1 ÷ √n": an upper bound, reached at a chance of 50%.
 */
export const roughHalfWidth = (count: number) => 1 / Math.sqrt(count);

/** Rough 95% range: chance ± 1 ÷ √count, clipped to 0..1. */
export const roughRange = (chance: number, count: number): Range => {
  const half = roughHalfWidth(count);
  return {low: Math.max(0, chance - half), high: Math.min(1, chance + half)};
};

/** True if the text is a real calendar date and that date is a Friday. */
const isIsoFriday = (iso: string) => isIsoDate(iso) && new Date(utcMs(iso)).getUTCDay() === 5;

/** A week is usable if its date is a real Friday, its counts are finite, and its Monday-to-Thursday average is above 0. */
export const isUsableWeek = (w: unknown): w is Week => {
  const v = w as Week;
  return typeof v?.friday === 'string' && isIsoFriday(v.friday) &&
    Array.isArray(v.monThu) && v.monThu.length === 4 &&
    [...v.monThu, v.fri].every(n => typeof n === 'number' && Number.isFinite(n) && n >= 0) &&
    mean(v.monThu) > 0;
};

/** The counts can be shown only when F and not F both have weeks; otherwise a chance is 0 ÷ 0. */
export const countsUsable = (c: Counts) => c.n > 0 && c.f > 0 && c.notF > 0;
