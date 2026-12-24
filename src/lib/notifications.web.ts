import type { Reminder } from './reminders';

export async function syncReminders(_plan: Reminder[]): Promise<boolean> {
  return true;
}
