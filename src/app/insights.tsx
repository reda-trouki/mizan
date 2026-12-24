import { useState } from 'react';
import { Text, View } from 'react-native';
import Svg, { Polygon, Rect } from 'react-native-svg';

import { usePalette } from '@/components/theme';
import { Card, cx, Eyebrow, Header, Screen, Tap } from '@/components/ui';
import { addDays, fromKey, MONTH_NAMES, MONTHS, shortDate, toKey, weekdayIndex } from '@/lib/dates';
import { activeDaysThisWeek, adherence, currentStreak, daySummary, type DayStatus } from '@/lib/stats';
import { useStore } from '@/store/store';

const STATUS: Record<DayStatus, { badge: string; text: string; box: string; tone: string }> = {
  full: { badge: '100%', text: 'All scheduled habits completed', box: 'bg-emerald-glaze/12', tone: 'text-good' },
  part: { badge: 'Partial', text: 'Partial daily completion', box: 'bg-brass/15', tone: 'text-brass' },
  missed: { badge: 'Open', text: 'No check-ins', box: 'bg-clay/10', tone: 'text-accent' },
  rest: { badge: 'Rest', text: 'Rest day, streaks preserved', box: 'bg-well', tone: 'text-muted' },
  none: { badge: 'Free', text: 'Nothing scheduled', box: 'bg-well', tone: 'text-muted' },
  future: { badge: 'Future', text: 'Upcoming day', box: 'bg-well', tone: 'text-muted' },
};

function Stat({ label, value, tone }: { label: string; value: string; tone: string }) {
  return (
    <Card className="flex-1 rounded-[18px] p-3.5">
      <Text numberOfLines={1} className="font-sans-medium text-[10px] text-muted">{label}</Text>
      <Text className={cx('mt-1 font-mono-bold text-xl', tone)}>{value}</Text>
    </Card>
  );
}

function Calendar() {
  const { state, today } = useStore();
  const p = usePalette();
  const [offset, setOffset] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);

  const base = fromKey(today);
  const month = new Date(base.getFullYear(), base.getMonth() + offset, 1, 12);
  const first = toKey(month);
  const length = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells: (string | null)[] = [...Array(weekdayIndex(first)).fill(null), ...Array.from({ length }, (_, i) => addDays(first, i))];
  while (cells.length % 7) cells.push(null);

  const selected = picked ?? today;
  const info = daySummary(state, selected, today);
  const meta = STATUS[info.status];

  const colors = (day: string, status: DayStatus): [string, string] => {
    if (status === 'full') return [['#246E53', '#183668', '#B84A27'][fromKey(day).getDate() % 3], '#FAF7F0'];
    if (status === 'part') return ['#C6923A', '#FAF7F0'];
    if (status === 'rest') return p.dark ? ['#333846', '#464C5E'] : ['#CFC5B4', '#EFE9DC'];
    return p.dark ? ['#232732', '#2F3442'] : ['#E5DED0', '#D3C9B6'];
  };

  const move = (d: number) => {
    setOffset(offset + d);
    setPicked(null);
  };

  return (
    <Card className="rounded-[24px]">
      <View className="mb-3 flex-row items-center justify-between">
        <View className="flex-row items-center gap-1">
          <Tap accessibilityLabel="Previous month" hitSlop={8} onPress={() => move(-1)} className="px-1.5">
            <Text className="font-mono-bold text-sm text-muted">‹</Text>
          </Tap>
          <Text className="font-sans-bold text-xs text-ink">{MONTH_NAMES[month.getMonth()]} {month.getFullYear()}</Text>
          <Tap accessibilityLabel="Next month" hitSlop={8} disabled={offset >= 0} onPress={() => move(1)} className={cx('px-1.5', offset >= 0 && 'opacity-30')}>
            <Text className="font-mono-bold text-sm text-muted">›</Text>
          </Tap>
        </View>
        <View className="flex-row items-center gap-2.5">
          {[['All', 'bg-emerald-glaze'], ['Part', 'bg-brass'], ['Rest', 'bg-muted/40']].map(([label, bg]) => (
            <View key={label} className="flex-row items-center gap-1">
              <View className={cx('h-2 w-2 rotate-45', bg)} />
              <Text className="font-sans-medium text-[10px] text-muted">{label}</Text>
            </View>
          ))}
        </View>
      </View>

      <View className="mb-1 flex-row">
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
          <Text key={i} className="flex-1 text-center font-mono text-[10px] text-muted">{d}</Text>
        ))}
      </View>

      {Array.from({ length: cells.length / 7 }, (_, w) => (
        <View key={w} className="flex-row">
          {cells.slice(w * 7, w * 7 + 7).map((day, i) => {
            if (!day) return <View key={i} className="aspect-square flex-1" />;
            const status = daySummary(state, day, today).status;
            const [bg, accent] = colors(day, status);
            return (
              <Tap key={day} accessibilityLabel={`${shortDate(day)}, ${STATUS[status].text}`} onPress={() => setPicked(day)} className={cx('aspect-square flex-1 rounded-[10px] border-[1.5px] p-[2px]', day === selected ? 'border-clay' : 'border-transparent')}>
                <Svg width="100%" height="100%" viewBox="0 0 40 40" opacity={status === 'future' ? 0.55 : 1}>
                  <Rect x="2" y="2" width="36" height="36" rx="6" fill={bg} />
                  <Polygon points="20,6 24,16 34,20 24,24 20,34 16,24 6,20 16,16" fill={accent} fillOpacity={0.3} />
                  <Rect x="16" y="16" width="8" height="8" rotation={45} origin="20, 20" fill={accent} fillOpacity={0.7} />
                </Svg>
              </Tap>
            );
          })}
        </View>
      ))}

      <View className="mt-3 flex-row items-center justify-between gap-2 border-t border-hairline pt-3">
        <View className="flex-1">
          <Text className="font-sans-bold text-xs text-ink">{shortDate(selected)}{selected === today ? ' · Today' : ''}</Text>
          <Text className="font-sans text-[11px] text-muted">{meta.text}{info.total ? ` · ${info.done}/${info.total}` : ''}</Text>
        </View>
        <View className={cx('rounded-md px-2.5 py-1', meta.box)}>
          <Text className={cx('font-mono-bold text-[11px]', meta.tone)}>{selected === today && info.status === 'missed' ? 'Active' : meta.badge}</Text>
        </View>
      </View>
    </Card>
  );
}

export default function Insights() {
  const { state, today } = useStore();
  const rates = state.habits.map((h) => ({ h, rate: adherence(h, state, today) }));
  const known = rates.flatMap((r) => (r.rate === null ? [] : [r.rate]));
  const average = known.length ? Math.round(known.reduce((a, b) => a + b, 0) / known.length) : 0;
  const top = Math.max(0, ...state.habits.map((h) => currentStreak(h, state, today)));

  const week = Array.from({ length: 7 }, (_, i) => {
    const day = addDays(today, i - 6);
    return { day, ...daySummary(state, day, today) };
  });
  const counted = week.filter((d) => d.total > 0 && d.status !== 'rest');
  const weekAverage = counted.length ? Math.round((counted.reduce((a, d) => a + d.ratio, 0) / counted.length) * 100) : 0;
  const now = fromKey(today);

  return (
    <Screen>
      <Header
        eyebrow="Analytics"
        eyebrowClass="text-accent"
        title="Consistency Insights"
        right={<Text className="overflow-hidden rounded-lg border border-hairline px-2.5 py-1 font-mono text-xs text-muted">{MONTHS[now.getMonth()]} {now.getFullYear()}</Text>}
      />

      <View className="flex-row gap-2.5">
        <Stat label="Adherence" value={`${average}%`} tone="text-good" />
        <Stat label="Top Streak" value={`${top}d`} tone="text-accent" />
        <Stat label="Weekly Goal" value={`${activeDaysThisWeek(state, today)}/${state.profile.weeklyGoal}d`} tone="text-cobalt" />
      </View>

      <Calendar />

      <Card className="gap-3.5">
        <View className="flex-row items-center justify-between">
          <View>
            <Eyebrow>Habit Strength</Eyebrow>
            <Text className="mt-0.5 font-sans-bold text-sm text-ink">30-Day Adherence</Text>
          </View>
          <Text className="font-mono text-[11px] text-muted">{state.habits.length} habit{state.habits.length === 1 ? '' : 's'}</Text>
        </View>
        {rates.map(({ h, rate }) => (
          <View key={h.id} className="gap-1.5">
            <View className="flex-row items-center justify-between gap-2">
              <Text numberOfLines={1} className="flex-1 font-sans-semi text-xs text-ink">{h.title}</Text>
              <Text className="font-mono-bold text-xs text-muted">{rate === null ? 'New' : `${rate}%`}</Text>
            </View>
            <View className="h-1.5 overflow-hidden rounded-full bg-well">
              <View className={cx('h-full rounded-full', (rate ?? 0) >= 85 ? 'bg-good' : (rate ?? 0) >= 75 ? 'bg-cobalt' : 'bg-brass')} style={{ width: `${rate ?? 0}%` }} />
            </View>
          </View>
        ))}
        {rates.length === 0 && <Text className="font-sans text-xs text-muted">Add a habit to start tracking.</Text>}
      </Card>

      <Card className="gap-3">
        <View className="flex-row items-center justify-between">
          <View>
            <Eyebrow>7-Day Cadence</Eyebrow>
            <Text className="mt-0.5 font-sans-bold text-sm text-ink">{shortDate(week[0].day)} – {shortDate(today)}</Text>
          </View>
          <Text className="font-mono-bold text-xs text-ink">{weekAverage}% avg</Text>
        </View>
        <View className="h-24 flex-row gap-2 border-b border-hairline pb-2">
          {week.map((d) => (
            <View key={d.day} accessibilityLabel={`${shortDate(d.day)}: ${d.done} of ${d.total}`} className="flex-1 items-center justify-end">
              <View
                className={cx('w-full max-w-[18px] rounded-t-md', d.day === today ? 'bg-clay' : d.ratio >= 0.5 ? 'bg-cobalt/80' : 'bg-hairline')}
                style={{ height: `${Math.max(6, d.ratio * 100)}%` }}
              />
            </View>
          ))}
        </View>
        <View className="flex-row gap-2">
          {week.map((d) => (
            <Text key={d.day} className={cx('flex-1 text-center text-[10px]', d.day === today ? 'font-mono-bold text-accent' : 'font-mono text-muted')}>
              {'MTWTFSS'[weekdayIndex(d.day)]}
            </Text>
          ))}
        </View>
      </Card>
    </Screen>
  );
}
