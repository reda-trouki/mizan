import { addDays, weekdayIndex, windowFor } from './dates';
import type { AppState, DayKey, GlazeKey, Habit, IconKey } from './types';

export type HabitTemplate = { title: string; icon: IconKey; time: string; target: string; glaze: GlazeKey };

export const SUGGESTED: (HabitTemplate & { desc: string })[] = [
  { title: 'Electrolytes & Water', desc: '500ml within 15 minutes of waking.', icon: 'water', time: '07:15', target: '500 ml', glaze: 'emerald' },
  { title: 'Screen Curfew', desc: 'Devices away 45 minutes before bed.', icon: 'phone', time: '22:00', target: '45 min', glaze: 'majorelle' },
  { title: 'Language Practice', desc: 'Focused daily reading or vocabulary.', icon: 'book', time: '13:30', target: '15 min', glaze: 'clay' },
];

export const PACKS: { key: string; title: string; summary: string; items: HabitTemplate[] }[] = [
  {
    key: 'sleep',
    title: 'Sleep Hygiene Pack',
    summary: '21:30 Dim Lights + 21:45 Journal',
    items: [
      { title: 'Dim Lights', icon: 'phone', time: '21:30', target: 'Wind down', glaze: 'majorelle' },
      { title: 'Journal 3 Lines', icon: 'book', time: '21:45', target: '3 lines', glaze: 'clay' },
    ],
  },
  {
    key: 'clarity',
    title: 'Morning Clarity Pack',
    summary: '07:15 Breathing + 08:30 Top 3 Tasks',
    items: [
      { title: 'Breathing Reset', icon: 'mind', time: '07:15', target: '5 min', glaze: 'emerald' },
      { title: 'Plan Top 3 Tasks', icon: 'focus', time: '08:30', target: '3 tasks', glaze: 'brass' },
    ],
  },
];

let counter = 0;
export const newId = () => `${Date.now().toString(36)}-${(counter++).toString(36)}`;

export const fromTemplate = (t: HabitTemplate, today: DayKey): Habit => ({
  id: newId(),
  title: t.title,
  icon: t.icon,
  time: t.time,
  target: t.target,
  glaze: t.glaze,
  window: windowFor(t.time),
  days: Array(7).fill(true),
  remind: true,
  createdAt: today,
  done: {},
});

export const emptyState = (): AppState => ({
  version: 1,
  darkMode: false,
  profile: { name: 'Friend', bio: 'Building calm, consistent daily systems', crest: 'majorelle', weeklyGoal: 6, remAm: '08:00', remPm: '20:30' },
  habits: [],
  restSince: null,
  restDays: {},
  notifEnabled: true,
  reflections: {},
});

/** The sample content from the design, with history generated relative to today. */
export function demoState(today: DayKey): AppState {
  const make = (t: HabitTemplate, streak: number, doneToday: boolean, days = Array(7).fill(true), remind = true): Habit => {
    const h = { ...fromTemplate(t, addDays(today, -45)), days, remind };
    let need = streak - (doneToday ? 1 : 0);
    if (doneToday) h.done[today] = true;
    let i = 1;
    for (; need > 0; i++) {
      const day = addDays(today, -i);
      if (!days[weekdayIndex(day)]) continue;
      h.done[day] = true;
      need--;
    }
    while (!days[weekdayIndex(addDays(today, -i))]) i++;
    i++; // one missed day ends the streak
    for (; i <= 45; i++) {
      const day = addDays(today, -i);
      if (days[weekdayIndex(day)] && i % 9 !== 0) h.done[day] = true;
    }
    return h;
  };

  return {
    ...emptyState(),
    profile: { ...emptyState().profile, name: 'Yasmine S.' },
    habits: [
      make({ title: 'Drink 2L Water', icon: 'water', time: '07:30', target: '2 L', glaze: 'emerald' }, 14, true),
      make({ title: 'Morning Sunlight', icon: 'sun', time: '08:00', target: '10 min', glaze: 'brass' }, 9, true),
      make({ title: 'Deep Work Block', icon: 'focus', time: '13:30', target: '25 min', glaze: 'majorelle' }, 6, false, [true, true, true, true, true, false, false]),
      make({ title: 'Read 20 Pages', icon: 'book', time: '20:30', target: '20 pages', glaze: 'clay' }, 5, false),
      make({ title: 'Evening Walk & Mobility', icon: 'walk', time: '21:15', target: '20 min', glaze: 'emerald' }, 11, false, Array(7).fill(true), false),
    ],
  };
}
