import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import Svg, { Polygon } from 'react-native-svg';

import { HabitCard } from '@/components/HabitCard';
import { Hero } from '@/components/Hero';
import { Icon, type IconName } from '@/components/icons';
import { GLAZES, useGlazeColor, usePalette } from '@/components/theme';
import { Card, cx, Divider, Eyebrow, Field, Screen, Tap } from '@/components/ui';
import { headerDate, toMinutes } from '@/lib/dates';
import { fromTemplate, SUGGESTED } from '@/lib/seed';
import { currentStreak, isScheduled } from '@/lib/stats';
import type { Mood, TimeWindow } from '@/lib/types';
import { useStore } from '@/store/store';
import { useUI } from '@/store/ui';

type Filter = 'All' | TimeWindow;
const FILTERS: { key: Filter; icon?: IconName }[] = [
  { key: 'All' },
  { key: 'Morning', icon: 'sunrise' },
  { key: 'Midday', icon: 'sun' },
  { key: 'Evening', icon: 'moon' },
];
const MOODS: { key: Mood; label: string; icon: IconName }[] = [
  { key: 'Calm', label: 'Calm', icon: 'focus' },
  { key: 'Focused', label: 'Focused', icon: 'mind' },
  { key: 'Low', label: 'Tired', icon: 'moon' },
];

function Reflection() {
  const { state, today, saveReflection } = useStore();
  const { showToast } = useUI();
  const p = usePalette();
  const entry = state.reflections[today];
  // null means "not edited": show whatever is saved for today.
  const [draft, setDraft] = useState<{ day: string; text: string } | null>(null);
  const note = draft?.day === today ? draft.text : (entry?.note ?? '');
  const saved = !!entry && (draft?.day !== today || draft.text.trim() === entry.note);

  return (
    <Card className="gap-3">
      <View className="flex-row items-center justify-between">
        <View>
          <Eyebrow className="text-accent">Daily Log</Eyebrow>
          <Text className="mt-0.5 font-sans-bold text-sm text-ink">Evening Reflection</Text>
        </View>
        {saved && <Text className="overflow-hidden rounded bg-emerald-glaze/15 px-2 py-0.5 font-mono-bold text-[10px] text-good">Saved</Text>}
      </View>
      <View className="flex-row gap-1.5">
        {MOODS.map((m) => {
          const on = entry?.mood === m.key;
          return (
            <Tap key={m.key} accessibilityState={{ selected: on }} onPress={() => saveReflection({ mood: m.key })} className={cx('flex-1 flex-row items-center justify-center gap-1.5 rounded-xl border py-2.5', on ? 'border-clay bg-clay/10' : 'border-hairline bg-well')}>
              <Icon name={m.icon} color={on ? p.accent : p.ink} size={14} />
              <Text className={cx('font-sans-medium text-[11px]', on ? 'text-accent' : 'text-ink')}>{m.label}</Text>
            </Tap>
          );
        })}
      </View>
      <View className="flex-row gap-2">
        <Field value={note} onChangeText={(text) => setDraft({ day: today, text })} placeholder="One key takeaway from today..." className="h-10 flex-1" maxLength={280} />
        <Tap
          onPress={() => {
            saveReflection({ note: note.trim() });
            setDraft(null);
            showToast(note.trim() ? 'Evening reflection saved' : 'Evening state logged');
          }}
          className="h-10 justify-center rounded-xl bg-ink px-3.5"
        >
          <Text className="font-sans-semi text-xs text-inverse">Save</Text>
        </Tap>
      </View>
    </Card>
  );
}

function Suggestions() {
  const { state, today, addHabits } = useStore();
  const { showToast } = useUI();
  const p = usePalette();
  const glaze = useGlazeColor();

  return (
    <View className="gap-2.5">
      <View className="flex-row items-center justify-between">
        <Text className="font-sans-semi text-[11px] uppercase tracking-[1.3px] text-muted">Suggested Habits</Text>
        <Text className="font-mono text-[10px] text-muted">Swipe</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} snapToInterval={244} decelerationRate="fast" className="-mx-5" contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}>
        {SUGGESTED.map((s) => {
          const added = state.habits.some((h) => h.title === s.title);
          return (
            <Card key={s.title} className="w-[232px] justify-between gap-3">
              <View className="flex-row items-center justify-between">
                <View className={cx('h-9 w-9 items-center justify-center rounded-xl', GLAZES[s.glaze].bg)}>
                  <Icon name={s.icon} color={glaze(s.glaze)} />
                </View>
                <Text className="overflow-hidden rounded border border-hairline px-2 py-0.5 font-mono text-[10px] text-muted">{s.time}</Text>
              </View>
              <View>
                <Text className="font-sans-bold text-sm text-ink">{s.title}</Text>
                <Text className="mt-0.5 font-sans text-[11px] text-muted">{s.desc}</Text>
              </View>
              <Tap
                disabled={added}
                onPress={() => {
                  addHabits([fromTemplate(s, today)]);
                  showToast(`Scheduled "${s.title}" at ${s.time}`);
                }}
                className={cx('h-9 flex-row items-center justify-center gap-1.5 rounded-lg border', added ? 'border-emerald-glaze/40' : 'border-hairline')}
              >
                <Icon name={added ? 'check' : 'plus'} color={added ? p.good : p.ink} size={14} strokeWidth={2} />
                <Text className={cx('font-sans-semi text-xs', added ? 'text-good' : 'text-ink')}>{added ? 'Added' : 'Add Habit'}</Text>
              </Tap>
            </Card>
          );
        })}
      </ScrollView>
    </View>
  );
}

export default function Today() {
  const { state, now, today, toggleRest } = useStore();
  const { open } = useUI();
  const router = useRouter();
  const p = usePalette();
  const [filter, setFilter] = useState<Filter>('All');
  const [hideDone, setHideDone] = useState(false);

  const hour = now.getHours();
  const period = hour < 12 ? 'Morning' : hour < 18 ? 'Midday' : 'Evening';
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const firstName = state.profile.name.trim().split(/\s+/)[0] || 'Friend';

  const scheduled = state.habits.filter((h) => isScheduled(h, today) || h.done[today]);
  const inWindow = scheduled.filter((h) => filter === 'All' || h.window === filter);
  const list = inWindow.filter((h) => !hideDone || !h.done[today]).sort((a, b) => toMinutes(a.time) - toMinutes(b.time));
  const topStreak = Math.max(0, ...state.habits.map((h) => currentStreak(h, state, today)));
  const allHidden = list.length === 0 && inWindow.length > 0;

  return (
    <Screen>
      <View className="flex-row items-end justify-between gap-2">
        <View className="flex-1">
          <View className="flex-row items-center gap-2">
            <Eyebrow>{headerDate(today)}</Eyebrow>
            <View className="h-1 w-1 rotate-45 bg-brass" />
            <Eyebrow className="text-accent">{period}</Eyebrow>
          </View>
          <Text numberOfLines={2} className="mt-0.5 font-sans-bold text-[21px] tracking-[-0.6px] text-ink">
            {greeting}, {firstName}
          </Text>
        </View>
        <Tap accessibilityLabel={`Top streak ${topStreak} days`} onPress={() => router.navigate('/insights')} className="h-9 flex-row items-center gap-1.5 rounded-xl border border-hairline bg-card px-3">
          <Icon name="mind" color={p.brass} size={14} />
          <Text className="font-mono-bold text-xs text-ink">{topStreak}</Text>
        </Tap>
        <ThemeButton />
      </View>

      {state.restSince && (
        <View className="flex-row items-center justify-between gap-2 rounded-2xl border border-brass/50 bg-card px-3.5 py-3">
          <View className="flex-1 flex-row items-center gap-2.5">
            <Icon name="moon" color={p.brass} size={16} />
            <Text numberOfLines={1} className="shrink font-sans-medium text-xs text-ink">Rest Mode active · Streaks protected</Text>
          </View>
          <Tap hitSlop={10} onPress={toggleRest}>
            <Text className="font-sans-bold text-[11px] text-accent">Resume</Text>
          </Tap>
        </View>
      )}

      <Hero done={scheduled.filter((h) => h.done[today]).length} total={scheduled.length} />

      <View className="flex-row items-center gap-2">
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 5 }}>
          {FILTERS.map((f) => {
            const on = filter === f.key;
            return (
              <Tap key={f.key} accessibilityState={{ selected: on }} onPress={() => setFilter(f.key)} className={cx('h-8 flex-row items-center gap-1 rounded-lg border px-2', on ? 'border-ink bg-ink' : 'border-hairline bg-card')}>
                {f.icon && <Icon name={f.icon} color={on ? p.inverse : p.muted} size={14} />}
                <Text className={cx('text-xs', on ? 'font-sans-semi text-inverse' : 'font-sans-medium text-muted')}>{f.key}</Text>
              </Tap>
            );
          })}
        </ScrollView>
        <Tap accessibilityLabel={hideDone ? 'Show completed' : 'Hide completed'} onPress={() => setHideDone(!hideDone)} className={cx('h-8 flex-row items-center gap-1 rounded-lg border px-2', hideDone ? 'border-clay/50 bg-clay/10' : 'border-hairline bg-card')}>
          <Icon name="eye" color={hideDone ? p.accent : p.muted} size={14} />
          <Text className={cx('font-sans-medium text-[11px]', hideDone ? 'text-accent' : 'text-muted')}>{hideDone ? 'Pending' : 'All'}</Text>
        </Tap>
      </View>

      <View className="gap-2.5">
        {list.map((h) => <HabitCard key={h.id} habit={h} />)}
        {list.length === 0 && (
          <Card className="items-center border-dashed p-6">
            <View className="mb-3 h-14 w-12 items-center justify-center rounded-t-[24px] rounded-b-lg border border-brass/40 bg-well">
              <Svg width={20} height={20} viewBox="0 0 24 24">
                <Polygon points="12 2 15 9 22 12 15 15 12 22 9 15 2 12 9 9" fill="none" stroke={p.muted} strokeWidth={1.6} />
              </Svg>
            </View>
            <Text className="text-center font-sans-bold text-sm text-ink">
              {allHidden ? 'All visible habits completed' : `No habits ${filter === 'All' ? 'today' : `this ${filter.toLowerCase()}`}`}
            </Text>
            <Text className="mt-1 text-center font-sans text-xs text-muted">
              {allHidden ? 'Show completed to review your tiles.' : 'Schedule a habit tile for this time of day.'}
            </Text>
            <Tap
              onPress={() => (allHidden ? setHideDone(false) : open({ kind: 'habit', window: filter === 'All' ? undefined : filter }))}
              className={cx('mt-3.5 rounded-xl border px-4 py-2.5', allHidden ? 'border-hairline' : 'border-clay bg-clay')}
            >
              <Text className={cx('font-sans-semi text-xs', allHidden ? 'text-ink' : 'text-white')}>{allHidden ? 'Show Completed' : '+ Add Habit'}</Text>
            </Tap>
          </Card>
        )}
      </View>

      <Divider />
      <Reflection />
      <Suggestions />
    </Screen>
  );
}

function ThemeButton() {
  const { toggleTheme } = useStore();
  const p = usePalette();
  return (
    <Tap accessibilityLabel="Toggle theme" onPress={toggleTheme} className="h-9 w-9 items-center justify-center rounded-xl border border-hairline bg-card">
      <Icon name={p.dark ? 'sun' : 'moon'} color={p.dark ? p.brass : p.cobalt} size={16} />
    </Tap>
  );
}
