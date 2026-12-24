import { addDays, weekdayIndex } from './dates';
import type { AppState, DayKey, Habit } from './types';

type Rest = Pick<AppState, 'restSince' | 'restDays'>;

export const isRest = (s: Rest, day: DayKey) => !!s.restDays[day] || (!!s.restSince && day >= s.restSince);

export const isScheduled = (h: Habit, day: DayKey) => !!h.days[weekdayIndex(day)];

export const firstDay = (h: Habit): DayKey =>
  Object.keys(h.done).reduce((min, k) => (k < min ? k : min), h.createdAt);

/**
 * Consecutive completed scheduled days ending today. Rest days and unscheduled
 * days are skipped, and an unfinished today does not break the run.
 */
export function currentStreak(h: Habit, s: Rest, today: DayKey): number {
  const start = firstDay(h);
  let n = 0;
  for (let day = today; day >= start; day = addDays(day, -1)) {
    if (h.done[day]) n++;
    else if (day !== today && isScheduled(h, day) && !isRest(s, day)) break;
  }
  return n;
}

export function bestStreak(h: Habit, s: Rest, today: DayKey): number {
  let run = 0;
  let best = 0;
  for (let day = firstDay(h); day <= today; day = addDays(day, 1)) {
    if (h.done[day]) best = Math.max(best, ++run);
    else if (day !== today && isScheduled(h, day) && !isRest(s, day)) run = 0;
  }
  return best;
}

/** Percentage of scheduled days completed over the last `span` days; null if nothing was due yet. */
export function adherence(h: Habit, s: Rest, today: DayKey, span = 30): number | null {
  const start = firstDay(h);
  let due = 0;
  let hit = 0;
  for (let i = 0; i < span; i++) {
    const day = addDays(today, -i);
    if (day < start) break;
    if (h.done[day]) {
      due++;
      hit++;
    } else if (day !== today && isScheduled(h, day) && !isRest(s, day)) due++;
  }
  return due ? Math.round((hit / due) * 100) : null;
}

export type DayStatus = 'full' | 'part' | 'missed' | 'rest' | 'none' | 'future';

export function daySummary(state: AppState, day: DayKey, today: DayKey) {
  const due = state.habits.filter((h) => h.done[day] || (firstDay(h) <= day && isScheduled(h, day)));
  const done = due.filter((h) => h.done[day]).length;
  const total = due.length;
  const ratio = total ? done / total : 0;
  let status: DayStatus;
  if (day > today) status = 'future';
  else if (total > 0 && done === total) status = 'full';
  else if (done > 0) status = 'part';
  else if (isRest(state, day)) status = 'rest';
  else status = total === 0 ? 'none' : 'missed';
  return { done, total, ratio, status };
}

/** Days with at least one check-in in the Monday-to-Sunday week containing `today`. */
export function activeDaysThisWeek(state: AppState, today: DayKey): number {
  const monday = addDays(today, -weekdayIndex(today));
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i)).filter((day) => state.habits.some((h) => h.done[day])).length;
}

export const totalCheckins = (state: AppState) => state.habits.reduce((n, h) => n + Object.keys(h.done).length, 0);

/** Closes an open rest period so the days it covered stay protected. */
export function endRest(state: AppState, today: DayKey): AppState {
  if (!state.restSince) return state;
  const restDays = { ...state.restDays };
  for (let day = state.restSince; day < today; day = addDays(day, 1)) restDays[day] = true;
  return { ...state, restSince: null, restDays };
}
