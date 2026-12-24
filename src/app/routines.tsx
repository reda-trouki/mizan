import { Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { Icon } from '@/components/icons';
import { usePalette } from '@/components/theme';
import { Card, cx, Divider, Eyebrow, Header, Screen, Tap } from '@/components/ui';
import { toMinutes } from '@/lib/dates';
import { fromTemplate, PACKS } from '@/lib/seed';
import { isScheduled } from '@/lib/stats';
import type { TimeWindow } from '@/lib/types';
import { useStore } from '@/store/store';
import { useUI } from '@/store/ui';

const WINDOWS: { name: TimeWindow; range: string }[] = [
  { name: 'Morning', range: '00:00 – 11:59' },
  { name: 'Midday', range: '12:00 – 17:59' },
  { name: 'Evening', range: '18:00 – 23:59' },
];

export default function Routines() {
  const { state, today, toggleDone, addHabits } = useStore();
  const { open, showToast } = useUI();
  const p = usePalette();

  const sorted = [...state.habits].sort((a, b) => toMinutes(a.time) - toMinutes(b.time));
  const pending = (w: TimeWindow) => sorted.filter((h) => h.window === w && isScheduled(h, today) && !h.done[today]);
  const spotlight = WINDOWS.find((w) => pending(w.name).length) ?? WINDOWS[2];
  const remaining = pending(spotlight.name).length;

  const run = (w: TimeWindow) => {
    const queue = pending(w).map((h) => h.id);
    if (!queue.length) return showToast(`All ${w} habits already completed`);
    open({ kind: 'runner', window: w, queue });
  };

  return (
    <Screen>
      <Header
        eyebrow="Scheduled Stacks"
        eyebrowClass="text-good"
        title="Daily Routines"
        right={
          <Tap onPress={() => open({ kind: 'habit' })} className="h-9 flex-row items-center gap-1 rounded-xl border border-hairline bg-card px-3">
            <Icon name="plus" color={p.ink} size={14} strokeWidth={2} />
            <Text className="font-sans-semi text-xs text-ink">Habit</Text>
          </Tap>
        }
      />

      <Card className="flex-row items-center justify-between gap-3 overflow-hidden border-brass/40">
        <View pointerEvents="none" className="absolute -bottom-4 -right-4">
          <Svg width={112} height={112} viewBox="0 0 100 100">
            <Path d="M10 100 V48 C10 24 30 10 50 4 C70 10 90 24 90 48 V100" fill="none" stroke={p.brass} strokeOpacity={0.15} strokeWidth={1.2} />
          </Svg>
        </View>
        <View className="flex-1">
          <Eyebrow className="text-accent">Guided Flow · {spotlight.range.split(' ')[0]}</Eyebrow>
          <Text className="mt-0.5 font-sans-bold text-base text-ink">{spotlight.name} Stack</Text>
          <Text className="mt-0.5 font-sans text-xs text-muted">
            {remaining ? `${remaining} step${remaining > 1 ? 's' : ''} remaining` : `All ${spotlight.name.toLowerCase()} habits completed`}
          </Text>
        </View>
        <Tap onPress={() => run(spotlight.name)} className="flex-row items-center gap-1.5 rounded-xl bg-clay px-3.5 py-2.5">
          <Svg width={14} height={14} viewBox="0 0 24 24">
            <Path d="M6 4l14 8-14 8z" fill="#FFFFFF" />
          </Svg>
          <Text className="font-sans-semi text-xs text-white">Start</Text>
        </Tap>
      </Card>

      <View className="gap-3.5">
        {WINDOWS.map((w) => {
          const items = sorted.filter((h) => h.window === w.name);
          const due = items.filter((h) => isScheduled(h, today) || h.done[today]);
          const doneCount = due.filter((h) => h.done[today]).length;
          return (
            <Card key={w.name} className="gap-2">
              <View className="flex-row items-center justify-between">
                <View>
                  <Text className="font-sans-bold text-sm text-ink">{w.name} Stack</Text>
                  <Text className="font-mono text-[11px] text-muted">{w.range}</Text>
                </View>
                <View className="flex-row items-center gap-2">
                  <Text className="overflow-hidden rounded border border-hairline bg-well px-2 py-0.5 font-mono-bold text-xs text-ink">{doneCount}/{due.length}</Text>
                  {doneCount < due.length && (
                    <Tap hitSlop={8} onPress={() => run(w.name)} className="rounded-lg bg-ink px-2.5 py-1.5">
                      <Text className="font-sans-semi text-[11px] text-inverse">Run</Text>
                    </Tap>
                  )}
                </View>
              </View>
              {items.map((h, i) => {
                const done = !!h.done[today];
                const off = !done && !isScheduled(h, today);
                return (
                  <View key={h.id} className={cx('flex-row items-center justify-between gap-2 py-2', i > 0 && 'border-t border-hairline')}>
                    <Tap disabled={off} onPress={() => toggleDone(h.id)} accessibilityRole="checkbox" accessibilityState={{ checked: done, disabled: off }} className={cx('flex-1 flex-row items-center gap-2.5', off && 'opacity-45')}>
                      <View className={cx('h-1.5 w-1.5 rotate-45', done ? 'bg-good' : 'bg-brass')} />
                      <Text className="font-mono text-[11px] text-muted">{h.time}</Text>
                      <Text numberOfLines={1} className={cx('shrink font-sans-medium text-xs', done ? 'text-muted line-through' : 'text-ink')}>{h.title}</Text>
                      {off && <Text className="font-mono text-[10px] text-muted">not today</Text>}
                    </Tap>
                    <Tap hitSlop={10} onPress={() => open({ kind: 'habit', id: h.id })} className="px-1.5">
                      <Text className="font-mono text-[10px] text-muted">Edit</Text>
                    </Tap>
                  </View>
                );
              })}
              {items.length === 0 && <Text className="font-sans text-xs text-muted">No habits in this window yet.</Text>}
            </Card>
          );
        })}
      </View>

      <Divider />

      <View className="gap-2.5">
        <Text className="font-sans-semi text-[11px] uppercase tracking-[1.3px] text-muted">Starter Routine Packs</Text>
        {PACKS.map((pack) => {
          const missing = pack.items.filter((t) => !state.habits.some((h) => h.title === t.title));
          const active = missing.length === 0;
          return (
            <Card key={pack.key} className="flex-row items-center justify-between gap-3 rounded-[20px]">
              <View className="flex-1">
                <Text className="font-sans-bold text-sm text-ink">{pack.title}</Text>
                <Text numberOfLines={1} className="mt-0.5 font-sans text-[11px] text-muted">{pack.summary}</Text>
              </View>
              <Tap
                disabled={active}
                onPress={() => {
                  addHabits(missing.map((t) => fromTemplate(t, today)));
                  showToast(`Activated pack (${missing.length} habit${missing.length > 1 ? 's' : ''} added)`);
                }}
                className={cx('rounded-xl border px-3 py-2', active ? 'border-transparent bg-emerald-glaze/12' : 'border-hairline')}
              >
                <Text className={cx('font-sans-semi text-xs', active ? 'text-good' : 'text-ink')}>{active ? 'Active' : 'Activate'}</Text>
              </Tap>
            </Card>
          );
        })}
      </View>
    </Screen>
  );
}
