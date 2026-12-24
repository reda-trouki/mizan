import type { DayKey, TimeWindow } from './types';

const pad = (n: number) => String(n).padStart(2, '0');

export const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export const toKey = (d: Date): DayKey => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** Noon avoids daylight-saving edges when stepping by days. */
export const fromKey = (k: DayKey) => {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d, 12);
};

export const addDays = (k: DayKey, n: number): DayKey => {
  const d = fromKey(k);
  d.setDate(d.getDate() + n);
  return toKey(d);
};

/** 0 = Monday ... 6 = Sunday */
export const weekdayIndex = (k: DayKey) => (fromKey(k).getDay() + 6) % 7;

export const shortDate = (k: DayKey) => {
  const d = fromKey(k);
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
};

export const headerDate = (k: DayKey) => `${WEEKDAYS[fromKey(k).getDay()]} ${shortDate(k)}`;

export const windowFor = (hhmm: string): TimeWindow => {
  const h = Number(hhmm.split(':')[0]);
  return h < 12 ? 'Morning' : h < 18 ? 'Midday' : 'Evening';
};

export const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

export const fromMinutes = (mins: number) => {
  const t = ((mins % 1440) + 1440) % 1440;
  return `${pad(Math.floor(t / 60))}:${pad(t % 60)}`;
};
