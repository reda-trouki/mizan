import assert from 'node:assert/strict';
import { test } from 'node:test';

import { addDays, fromMinutes, weekdayIndex, windowFor } from '../src/lib/dates';
import { reminderPlan } from '../src/lib/reminders';
import { demoState, emptyState, fromTemplate } from '../src/lib/seed';
import { adherence, bestStreak, currentStreak, daySummary, endRest } from '../src/lib/stats';
import type { Habit } from '../src/lib/types';

const today = '2026-12-23'; // Wednesday
const rest = { restSince: null, restDays: {} };
const habit = (offsets: number[], extra: Partial<Habit> = {}): Habit => ({
  ...fromTemplate({ title: 'T', icon: 'sun', time: '08:00', target: '', glaze: 'clay' }, addDays(today, -20)),
  done: Object.fromEntries(offsets.map((n) => [addDays(today, -n), true as const])),
  ...extra,
});

test('dates', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2028-03-01', -1), '2028-02-29');
  assert.equal(weekdayIndex(today), 2);
  assert.equal(windowFor('11:59'), 'Morning');
  assert.equal(windowFor('18:00'), 'Evening');
  assert.equal(fromMinutes(-15), '23:45');
});

test('an unfinished today keeps the streak, a missed day ends it', () => {
  assert.equal(currentStreak(habit([1, 2, 3]), rest, today), 3);
  assert.equal(currentStreak(habit([0, 1, 2]), rest, today), 3);
  assert.equal(currentStreak(habit([2, 3]), rest, today), 0);
  assert.equal(bestStreak(habit([1, 5, 6, 7]), rest, today), 3);
});

test('unscheduled and rest days do not break a streak', () => {
  // 19 and 20 Dec 2026 are a weekend.
  const weekdays = habit([1, 2, 5], { days: [true, true, true, true, true, false, false] });
  assert.equal(currentStreak(weekdays, rest, today), 3);
  const resting = { restSince: null, restDays: { [addDays(today, -2)]: true as const } };
  assert.equal(currentStreak(habit([1, 3]), resting, today), 2);
});

test('ending rest mode keeps the covered days protected', () => {
  const state = endRest({ ...emptyState(), restSince: addDays(today, -3) }, today);
  assert.equal(state.restSince, null);
  assert.deepEqual(Object.keys(state.restDays), [3, 2, 1].map((n) => addDays(today, -n)));
  assert.equal(currentStreak(habit([4, 5]), state, today), 2);
});

test('adherence and day summaries', () => {
  assert.equal(adherence(habit([], { createdAt: today }), rest, today), null);
  assert.equal(adherence(habit([1], { createdAt: addDays(today, -2) }), rest, today), 50);
  const state = demoState(today);
  assert.equal(daySummary(state, today, today).status, 'part');
  assert.equal(daySummary(state, addDays(today, 1), today).status, 'future');
});

test('sample data matches the streaks in the design', () => {
  const state = demoState(today);
  assert.deepEqual(state.habits.map((h) => currentStreak(h, state, today)), [14, 9, 6, 5, 11]);
});

test('reminder plan', () => {
  const state = demoState(today);
  // 2 check-ins, 3 daily habits, 5 weekdays for the weekday habit; one habit has reminders off.
  const plan = reminderPlan(state);
  assert.equal(plan.length, 10);
  assert.deepEqual(plan.filter((r) => r.weekday).map((r) => r.weekday), [2, 3, 4, 5, 6]);
  assert.equal(reminderPlan({ ...state, notifEnabled: false }).length, 0);
  assert.equal(reminderPlan({ ...state, restSince: today }).length, 0);
});
