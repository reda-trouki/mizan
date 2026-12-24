import * as Haptics from 'expo-haptics';
import { Platform, Text, View } from 'react-native';
import Svg, { Polyline, Rect } from 'react-native-svg';

import { addDays } from '@/lib/dates';
import { currentStreak } from '@/lib/stats';
import type { Habit } from '@/lib/types';
import { useStore } from '@/store/store';
import { useUI } from '@/store/ui';

import { Icon } from './icons';
import { GLAZES, useGlazeColor, usePalette } from './theme';
import { cx, Tap } from './ui';

export function HabitCard({ habit: h }: { habit: Habit }) {
  const { state, today, toggleDone } = useStore();
  const { open } = useUI();
  const p = usePalette();
  const glaze = useGlazeColor();
  const done = !!h.done[today];
  const recent = [4, 3, 2, 1, 0].map((n) => !!h.done[addDays(today, -n)]);

  const toggle = () => {
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toggleDone(h.id);
  };
  const stroke = done ? undefined : p.faint;

  return (
    <View className={cx('flex-row items-center gap-2.5 rounded-[18px] border p-3.5', done ? 'border-emerald-glaze/30 bg-emerald-glaze/10' : 'border-hairline bg-card')}>
      <Tap onPress={toggle} accessibilityLabel={`${h.title}, ${done ? 'completed' : 'not completed'}`} className="flex-1 flex-row items-center gap-3">
        <View className={cx('h-10 w-10 items-center justify-center rounded-t-[20px] rounded-b-lg', done ? 'bg-emerald-glaze/15' : cx('border border-hairline', GLAZES[h.glaze].bg))}>
          <Icon name={h.icon} color={done ? p.good : glaze(h.glaze)} />
        </View>
        <View className={cx('flex-1', done && 'opacity-65')}>
          <View className="flex-row items-center gap-2">
            <Text numberOfLines={1} className="shrink font-sans-semi text-[14px] text-ink">{h.title}</Text>
            {!!h.target && <Text numberOfLines={1} className="font-mono text-[10px] text-muted">{h.target}</Text>}
          </View>
          <View className="mt-1 flex-row items-center gap-2">
            <Text className="font-mono-bold text-[11px] text-ink/80">{h.time}</Text>
            <Text className="text-[11px] text-muted">·</Text>
            <Text className="font-mono text-[11px] text-muted">{currentStreak(h, state, today)}d</Text>
            <View className="ml-1 flex-row items-center gap-1.5">
              {recent.map((v, i) => (
                <View key={i} className={cx('h-1.5 w-1.5 rotate-45', v ? 'bg-good' : 'bg-hairline')} />
              ))}
            </View>
          </View>
        </View>
      </Tap>

      <Tap onPress={() => open({ kind: 'habit', id: h.id })} accessibilityLabel={`Edit ${h.title}`} hitSlop={6} className="h-8 w-8 items-center justify-center">
        <Icon name="pencil" color={p.muted} size={14} />
      </Tap>
      <Tap onPress={toggle} accessibilityRole="checkbox" accessibilityState={{ checked: done }} accessibilityLabel={`Toggle ${h.title}`} hitSlop={6} className="h-8 w-8 items-center justify-center">
        <Svg width={28} height={28} viewBox="0 0 32 32">
          <Rect x="4" y="4" width="24" height="24" rx="4" fill={done ? '#246E53' : 'none'} stroke={stroke ?? p.brass} strokeWidth={1.4} />
          <Rect x="7" y="7" width="18" height="18" rx="2" rotation={45} origin="16, 16" fill={done ? '#246E53' : 'none'} stroke={stroke ?? p.cream} strokeOpacity={0.5} strokeWidth={1} />
          {done && <Polyline points="11.5 16.5 14.5 19.5 21 13" fill="none" stroke={p.cream} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />}
        </Svg>
      </Tap>
    </View>
  );
}
