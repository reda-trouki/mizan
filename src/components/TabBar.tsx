import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { BottomTabBarProps } from 'expo-router/js-tabs';

import { useUI } from '@/store/ui';

import { Icon, type IconName } from './icons';
import { usePalette } from './theme';
import { cx, Tap } from './ui';

const TABS: Record<string, { label: string; icon: IconName }> = {
  index: { label: 'Today', icon: 'home' },
  insights: { label: 'Insights', icon: 'chart' },
  routines: { label: 'Routines', icon: 'stacks' },
  profile: { label: 'Profile', icon: 'user' },
};

export function TabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const p = usePalette();
  const { open } = useUI();

  const items = state.routes.map((route, i) => {
    const tab = TABS[route.name];
    if (!tab) return null;
    const active = state.index === i;
    return (
      <Tap
        key={route.key}
        accessibilityRole="tab"
        accessibilityState={{ selected: active }}
        className="flex-1 items-center gap-1 py-1"
        onPress={() => {
          const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!active && !event.defaultPrevented) navigateToTab(route.key);
        }}
      >
        <Icon name={tab.icon} color={active ? p.accent : p.muted} size={20} strokeWidth={active ? 2 : 1.75} />
        <Text className={cx('text-[10px]', active ? 'font-sans-semi text-accent' : 'font-sans-medium text-muted')}>{tab.label}</Text>
      </Tap>
    );
  });

  return (
    <View className="flex-row items-center border-t border-hairline bg-card px-3 pt-2" style={{ paddingBottom: Math.max(insets.bottom, 12) }}>
      {items.slice(0, 2)}
      <View className="px-2">
        <Tap accessibilityLabel="Add habit" onPress={() => open({ kind: 'habit' })} className="h-11 w-11 items-center justify-center rounded-xl border border-brass/50 bg-clay">
          <Icon name="plus" color="#FFFFFF" size={20} strokeWidth={2.25} />
        </Tap>
      </View>
      {items.slice(2)}
    </View>
  );
}
