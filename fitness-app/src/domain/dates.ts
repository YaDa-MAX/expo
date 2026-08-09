import type { IsoDate } from './types';

const DAY_MS = 24 * 60 * 60 * 1000;

/** Today in the device's local time zone as `YYYY-MM-DD`. */
export function todayIso(): IsoDate {
  return toIso(new Date());
}

export function toIso(date: Date): IsoDate {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Parses an ISO date as UTC midnight so arithmetic never shifts across DST. */
function parse(iso: IsoDate): number {
  const [year, month, day] = iso.split('-').map(Number);
  return Date.UTC(year, month - 1, day);
}

export function addDays(iso: IsoDate, days: number): IsoDate {
  const date = new Date(parse(iso) + days * DAY_MS);
  return `${date.getUTCFullYear()}-${`${date.getUTCMonth() + 1}`.padStart(2, '0')}-${`${date.getUTCDate()}`.padStart(
    2,
    '0'
  )}`;
}

/** Whole days from `from` to `to`. Negative when `to` lies before `from`. */
export function daysBetween(from: IsoDate, to: IsoDate): number {
  return Math.round((parse(to) - parse(from)) / DAY_MS);
}

/** Monday of the week `iso` belongs to. */
export function startOfWeek(iso: IsoDate): IsoDate {
  const weekday = new Date(parse(iso)).getUTCDay(); // 0 = sunday
  const offset = weekday === 0 ? -6 : 1 - weekday;
  return addDays(iso, offset);
}

const WEEKDAYS = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
const MONTHS = [
  'Januar',
  'Februar',
  'März',
  'April',
  'Mai',
  'Juni',
  'Juli',
  'August',
  'September',
  'Oktober',
  'November',
  'Dezember',
];

export function weekdayName(iso: IsoDate): string {
  return WEEKDAYS[new Date(parse(iso)).getUTCDay()];
}

/** e.g. `9. August` — used in headers and log lists. */
export function formatDate(iso: IsoDate): string {
  const date = new Date(parse(iso));
  return `${date.getUTCDate()}. ${MONTHS[date.getUTCMonth()]}`;
}

/** `mm:ss`, or `h:mm:ss` beyond an hour. */
export function formatClock(totalSeconds: number): string {
  const seconds = Math.max(0, Math.round(totalSeconds));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const rest = seconds % 60;
  const mm = `${minutes}`.padStart(hours > 0 ? 2 : 1, '0');
  return hours > 0 ? `${hours}:${mm}:${`${rest}`.padStart(2, '0')}` : `${mm}:${`${rest}`.padStart(2, '0')}`;
}

/** Compact duration for summaries, e.g. `42 min`. */
export function formatMinutes(totalSeconds: number): string {
  const minutes = Math.round(totalSeconds / 60);
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  return `${hours} h ${minutes % 60} min`;
}
