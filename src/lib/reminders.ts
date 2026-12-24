import { toMinutes } from './dates';
import type { AppState } from './types';

export type Reminder = { title: string; body: string; hour: number; minute: number; weekday?: number };

/** iOS keeps at most 64 pending local notifications per app. */
export const MAX_REMINDERS = 64;

/** Pure description of what should be scheduled. `weekday` uses Expo's 1 = Sunday. */
export function reminderPlan(state: AppState): Reminder[] {
  if (!state.notifEnabled || state.restSince) return [];
  const at = (hhmm: string) => ({ hour: Math.floor(toMinutes(hhmm) / 60), minute: toMinutes(hhmm) % 60 });
  const plan: Reminder[] = [
    { title: 'Morning check-in', body: 'Set the first tile of the day.', ...at(state.profile.remAm) },
    { title: 'Evening check-in', body: 'Glaze the last facets and reflect.', ...at(state.profile.remPm) },
  ];
  for (const h of state.habits) {
    if (!h.remind) continue;
    const base = { title: h.title, body: h.target ? `Goal: ${h.target}` : 'Time for your habit.', ...at(h.time) };
    if (h.days.every(Boolean)) plan.push(base);
    else h.days.forEach((on, i) => on && plan.push({ ...base, weekday: ((i + 1) % 7) + 1 }));
  }
  return plan.slice(0, MAX_REMINDERS);
}
