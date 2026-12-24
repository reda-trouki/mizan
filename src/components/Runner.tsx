import { useEffect, useState } from 'react';
import { Modal, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import type { Habit, TimeWindow } from '@/lib/types';
import { useStore } from '@/store/store';
import { useUI } from '@/store/ui';

import { Icon } from './icons';
import { usePalette } from './theme';
import { ToastHost } from './ToastHost';
import { Eyebrow, Tap } from './ui';

function StepTimer({ seconds }: { seconds: number }) {
  const { showToast } = useUI();
  const [left, setLeft] = useState(seconds);
  // An end timestamp keeps the countdown right after the app is backgrounded.
  const [endsAt, setEndsAt] = useState<number | null>(null);

  useEffect(() => {
    if (endsAt === null) return;
    const timer = setInterval(() => {
      const next = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
      setLeft(next);
      if (next === 0) {
        setEndsAt(null);
        showToast('Step timer finished');
      }
    }, 250);
    return () => clearInterval(timer);
  }, [endsAt, showToast]);

  const label = endsAt !== null ? 'Pause Timer' : left === 0 ? 'Done' : left < seconds ? 'Resume Timer' : 'Start Timer';
  const mm = String(Math.floor(left / 60)).padStart(2, '0');
  const ss = String(left % 60).padStart(2, '0');

  return (
    <View className="mt-6 items-center gap-2.5">
      <Text className="font-mono-bold text-3xl text-ink">{mm}:{ss}</Text>
      <Tap disabled={left === 0} onPress={() => setEndsAt(endsAt === null ? Date.now() + left * 1000 : null)} className="rounded-lg bg-majorelle px-4 py-2">
        <Text className="font-sans-semi text-xs text-white">{label}</Text>
      </Tap>
    </View>
  );
}

export function Runner({ window, queue }: { window: TimeWindow; queue: string[] }) {
  const { state, toggleDone } = useStore();
  const { close, showToast } = useUI();
  const p = usePalette();
  const insets = useSafeAreaInsets();
  const [index, setIndex] = useState(0);
  const habit: Habit | undefined = state.habits.find((h) => h.id === queue[index]);

  const advance = () => {
    if (index + 1 >= queue.length) {
      close();
      showToast(`${window} stack complete`);
    } else setIndex(index + 1);
  };

  if (!habit) return null;
  const minutes = habit.target.match(/(\d+)\s*m(in(ute)?s?)?\b/i);

  return (
    <Modal visible animationType="slide" onRequestClose={close} statusBarTranslucent navigationBarTranslucent>
      <View className="flex-1 justify-between bg-screen px-6" style={{ paddingTop: insets.top + 16, paddingBottom: insets.bottom + 20 }}>
        <View className="flex-row items-center justify-between">
          <View>
            <Eyebrow className="text-accent">{window} Stack</Eyebrow>
            <Text className="mt-0.5 font-mono text-xs text-muted">Step {index + 1} of {queue.length}</Text>
          </View>
          <Tap accessibilityLabel="Close routine" onPress={close} className="h-10 w-10 items-center justify-center rounded-xl border border-hairline bg-card">
            <Icon name="close" color={p.ink} size={16} strokeWidth={2} />
          </Tap>
        </View>

        <View className="min-h-[340px] w-full max-w-[290px] items-center justify-center self-center px-6 py-10">
          <Svg width="100%" height="100%" viewBox="0 0 280 340" preserveAspectRatio="none" style={{ position: 'absolute', top: 0, left: 0 }}>
            <Path d="M12 336 V142 C12 72 72 24 140 8 C208 24 268 72 268 142 V336 Z" fill={p.brass} fillOpacity={0.03} stroke={p.brass} strokeOpacity={0.4} strokeWidth={1.3} />
            <Path d="M24 326 V146 C24 82 78 38 140 22 C202 38 256 82 256 146 V326 Z" fill="none" stroke={p.brass} strokeOpacity={0.15} strokeWidth={0.9} />
          </Svg>
          <View className="mb-4 h-16 w-14 items-center justify-center rounded-t-[28px] rounded-b-xl border border-brass/50 bg-card">
            <Icon name={habit.icon} color={p.accent} size={22} />
          </View>
          <Text className="mb-1 font-mono text-xs text-muted">{habit.time}</Text>
          <Text className="text-center font-sans-bold text-xl text-ink">{habit.title}</Text>
          <Text className="mt-1 font-mono text-xs text-good">{habit.target || 'Check-off'}</Text>
          {minutes && <StepTimer key={habit.id} seconds={Number(minutes[1]) * 60} />}
        </View>

        <View className="flex-row items-center gap-2.5">
          <Tap onPress={advance} className="h-12 justify-center rounded-xl border border-hairline bg-card px-5">
            <Text className="font-sans-semi text-xs text-muted">Skip</Text>
          </Tap>
          <Tap
            onPress={() => {
              toggleDone(habit.id, true);
              advance();
            }}
            className="h-12 flex-1 flex-row items-center justify-center gap-2 rounded-xl bg-emerald-glaze"
          >
            <Icon name="check" color="#FFFFFF" size={16} strokeWidth={2.5} />
            <Text className="font-sans-semi text-sm text-white">{index === queue.length - 1 ? 'Finish Stack' : 'Complete & Next'}</Text>
          </Tap>
        </View>
      </View>
      <ToastHost />
    </Modal>
  );
}
