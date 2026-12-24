export type TimeWindow = 'Morning' | 'Midday' | 'Evening';
export type GlazeKey = 'emerald' | 'clay' | 'majorelle' | 'brass';
export type IconKey = 'water' | 'sun' | 'focus' | 'book' | 'walk' | 'phone' | 'mind' | 'fitness';
export type Mood = '' | 'Calm' | 'Focused' | 'Low';

/** Local calendar day, "YYYY-MM-DD". */
export type DayKey = string;

export interface Habit {
  id: string;
  title: string;
  icon: IconKey;
  window: TimeWindow;
  time: string; // "HH:mm"
  target: string;
  glaze: GlazeKey;
  days: boolean[]; // Monday first
  remind: boolean;
  createdAt: DayKey;
  done: Record<DayKey, true>;
}

export interface Profile {
  name: string;
  bio: string;
  crest: GlazeKey;
  weeklyGoal: number;
  remAm: string;
  remPm: string;
}

export interface AppState {
  version: 1;
  darkMode: boolean;
  profile: Profile;
  habits: Habit[];
  restSince: DayKey | null;
  restDays: Record<DayKey, true>;
  notifEnabled: boolean;
  reflections: Record<DayKey, { mood: Mood; note: string }>;
}
