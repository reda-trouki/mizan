import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import type { Reminder } from './reminders';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const CHANNEL = 'reminders';
let queue: Promise<unknown> = Promise.resolve();

async function apply(plan: Reminder[]): Promise<boolean> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!plan.length) return true;
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL, {
      name: 'Habit reminders',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  let permission = await Notifications.getPermissionsAsync();
  if (!permission.granted && permission.canAskAgain) permission = await Notifications.requestPermissionsAsync();
  if (!permission.granted) return false;

  for (const r of plan) {
    await Notifications.scheduleNotificationAsync({
      content: { title: r.title, body: r.body },
      trigger:
        r.weekday === undefined
          ? { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: r.hour, minute: r.minute, channelId: CHANNEL }
          : { type: Notifications.SchedulableTriggerInputTypes.WEEKLY, weekday: r.weekday, hour: r.hour, minute: r.minute, channelId: CHANNEL },
    });
  }
  return true;
}

/** Replaces every scheduled reminder. Calls run one after another. Resolves false if permission is missing. */
export function syncReminders(plan: Reminder[]): Promise<boolean> {
  const next = queue.then(() => apply(plan)).catch((e) => {
    console.warn('Could not schedule reminders', e);
    return false;
  });
  queue = next;
  return next;
}
