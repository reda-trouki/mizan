import type { ReactNode } from 'react';
import { Pressable, ScrollView, Text, TextInput, View, type PressableProps, type TextInputProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { twMerge } from 'tailwind-merge';

import { usePalette } from './theme';

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

export function Tap({ className, ...props }: PressableProps & { className?: string }) {
  return <Pressable accessibilityRole="button" className={cx('active:opacity-70', className)} {...props} />;
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <View className={twMerge('rounded-[22px] border border-hairline bg-card p-4 shadow-sm', className)}>{children}</View>;
}

export function Screen({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      className="flex-1 bg-screen"
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
      contentContainerStyle={{ paddingTop: insets.top + 8, paddingHorizontal: 20, paddingBottom: 28, gap: 20 }}
    >
      {children}
    </ScrollView>
  );
}

export function Eyebrow({ children, className = 'text-muted' }: { children: ReactNode; className?: string }) {
  return <Text className={cx('font-sans-semi text-[10px] uppercase tracking-[1.4px]', className)}>{children}</Text>;
}

export function Header({ eyebrow, eyebrowClass, title, right }: { eyebrow: ReactNode; eyebrowClass?: string; title: string; right?: ReactNode }) {
  return (
    <View className="flex-row items-end justify-between gap-2">
      <View className="flex-1">
        <Eyebrow className={eyebrowClass}>{eyebrow}</Eyebrow>
        <Text numberOfLines={1} adjustsFontSizeToFit className="mt-0.5 font-sans-bold text-[24px] tracking-[-0.6px] text-ink">
          {title}
        </Text>
      </View>
      {right}
    </View>
  );
}

export function Divider() {
  return (
    <View className="flex-row items-center gap-3">
      <View className="h-px flex-1 bg-hairline" />
      <View className="h-2 w-2 rotate-45 border border-brass/70" />
      <View className="h-px flex-1 bg-hairline" />
    </View>
  );
}

export function Toggle({ on, onPress, label, tone = 'bg-emerald-glaze' }: { on: boolean; onPress: () => void; label: string; tone?: string }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: on }}
      hitSlop={10}
      className={cx('h-6 w-11 justify-center rounded-full p-0.5', on ? tone : 'bg-hairline')}
    >
      <View className={cx('h-5 w-5 rounded-full bg-cream shadow-sm', on && 'self-end')} />
    </Pressable>
  );
}

export function Field({ className, ...props }: TextInputProps & { className?: string }) {
  const p = usePalette();
  return (
    <TextInput
      placeholderTextColor={p.muted}
      className={cx('rounded-xl border border-hairline bg-well px-3.5 font-sans text-[13px] text-ink focus:border-clay', className)}
      {...props}
    />
  );
}
