import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState as RNAppState } from 'react-native';
import { Uniwind } from 'uniwind';

import { toKey } from '@/lib/dates';
import { syncReminders } from '@/lib/notifications';
import { reminderPlan } from '@/lib/reminders';
import { demoState, emptyState } from '@/lib/seed';
import { endRest } from '@/lib/stats';
import { storage } from '@/lib/storage';
import type { AppState, DayKey, Habit } from '@/lib/types';

const STORAGE_KEY = 'mizan_state_v1';

function load(today: DayKey): AppState {
  try {
    const raw = storage.get(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.version === 1) return { ...emptyState(), ...parsed };
    }
  } catch (e) {
    console.warn('Could not read saved data', e);
  }
  return demoState(today);
}

function useNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const tick = () => setNow(new Date());
    const timer = setInterval(tick, 30_000);
    const sub = RNAppState.addEventListener('change', (s) => s === 'active' && tick());
    return () => {
      clearInterval(timer);
      sub.remove();
    };
  }, []);
  return now;
}

function useStoreValue() {
  const now = useNow();
  const today = toKey(now);
  const [state, setState] = useState(() => load(toKey(new Date())));
  const [remindersBlocked, setBlocked] = useState(false);

  const update = useCallback((fn: (s: AppState) => AppState) => setState(fn), []);

  useEffect(() => {
    try {
      storage.set(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('Could not save data', e);
    }
  }, [state]);

  useEffect(() => {
    Uniwind.setTheme(state.darkMode ? 'dark' : 'light');
  }, [state.darkMode]);

  // Reschedule only when something that affects reminders changes.
  const planKey = JSON.stringify(reminderPlan(state));
  const latestRequest = useRef(0);
  useEffect(() => {
    const id = ++latestRequest.current;
    const timer = setTimeout(() => {
      syncReminders(JSON.parse(planKey)).then((ok) => id === latestRequest.current && setBlocked(!ok));
    }, 400);
    return () => clearTimeout(timer);
  }, [planKey]);

  const actions = useMemo(
    () => ({
      toggleDone: (id: string, value?: boolean) =>
        update((s) => {
          const day = toKey(new Date());
          return {
            ...s,
            habits: s.habits.map((h) => {
              if (h.id !== id) return h;
              const done = { ...h.done };
              if (value ?? !done[day]) done[day] = true;
              else delete done[day];
              return { ...h, done };
            }),
          };
        }),
      addHabits: (habits: Habit[]) => update((s) => ({ ...s, habits: [...s.habits, ...habits] })),
      saveHabit: (habit: Habit) => update((s) => ({ ...s, habits: s.habits.map((h) => (h.id === habit.id ? habit : h)) })),
      removeHabit: (id: string) => update((s) => ({ ...s, habits: s.habits.filter((h) => h.id !== id) })),
      insertHabit: (habit: Habit, index: number) =>
        update((s) => {
          const habits = [...s.habits];
          habits.splice(index, 0, habit);
          return { ...s, habits };
        }),
      toggleRest: () =>
        update((s) => (s.restSince ? endRest(s, toKey(new Date())) : { ...s, restSince: toKey(new Date()) })),
      toggleNotifications: () => update((s) => ({ ...s, notifEnabled: !s.notifEnabled })),
      toggleTheme: () => update((s) => ({ ...s, darkMode: !s.darkMode })),
      saveProfile: (profile: AppState['profile']) => update((s) => ({ ...s, profile })),
      saveReflection: (patch: Partial<AppState['reflections'][string]>) =>
        update((s) => {
          const day = toKey(new Date());
          const current = s.reflections[day] ?? { mood: '', note: '' };
          return { ...s, reflections: { ...s.reflections, [day]: { ...current, ...patch } } };
        }),
      reset: (mode: 'demo' | 'empty') =>
        update((s) => ({ ...(mode === 'demo' ? demoState(toKey(new Date())) : emptyState()), darkMode: s.darkMode })),
    }),
    [update],
  );

  return { state, now, today, remindersBlocked, ...actions };
}

const StoreContext = createContext<ReturnType<typeof useStoreValue> | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  return <StoreContext.Provider value={useStoreValue()}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const store = useContext(StoreContext);
  if (!store) throw new Error('useStore must be used inside StoreProvider');
  return store;
}
