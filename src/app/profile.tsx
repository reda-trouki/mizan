import { Alert, Platform, Text, View } from 'react-native';
import Svg, { Polygon, Rect } from 'react-native-svg';

import { Icon, type IconName } from '@/components/icons';
import { GLAZES, usePalette } from '@/components/theme';
import { Card, cx, Header, Screen, Tap, Toggle } from '@/components/ui';
import { exportBackup } from '@/lib/backup';
import { bestStreak, totalCheckins } from '@/lib/stats';
import { useStore } from '@/store/store';
import { useUI } from '@/store/ui';

const initials = (name: string) => {
  const parts = (name.trim() || 'M').split(/\s+/);
  return (parts.length === 1 ? parts[0].slice(0, 2) : parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

function Row({ icon, color, box, title, subtitle, children }: { icon: IconName; color: string; box: string; title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <View className="flex-row items-center justify-between gap-3 border-b border-hairline p-4">
      <View className="flex-1 flex-row items-center gap-3">
        <View className={cx('h-9 w-9 items-center justify-center rounded-xl', box)}>
          <Icon name={icon} color={color} size={16} />
        </View>
        <View className="flex-1">
          <Text className="font-sans-semi text-sm text-ink">{title}</Text>
          <Text className="font-sans text-[11px] text-muted">{subtitle}</Text>
        </View>
      </View>
      {children}
    </View>
  );
}

export default function Profile() {
  const { state, today, remindersBlocked, toggleRest, toggleNotifications, toggleTheme, reset } = useStore();
  const { open, showToast } = useUI();
  const p = usePalette();
  const { profile } = state;

  const best = Math.max(0, ...state.habits.map((h) => bestStreak(h, state, today)));
  const crests = [
    { label: '7-Day Clay', days: 7, color: '#B84A27' },
    { label: '14-Day Brass', days: 14, color: '#C6923A' },
    { label: '30-Day Cobalt', days: 30, color: '#183668' },
  ];

  const doReset = (mode: 'demo' | 'empty') => {
    reset(mode);
    showToast(mode === 'demo' ? 'Sample data restored' : 'All data cleared');
  };
  const askReset = () => {
    if (Platform.OS === 'web') {
      if (window.confirm('Erase all habits and history?')) doReset('empty');
      return;
    }
    Alert.alert('Reset data', 'This replaces your habits and history. It cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Load sample data', onPress: () => doReset('demo') },
      { text: 'Erase everything', style: 'destructive', onPress: () => doReset('empty') },
    ]);
  };

  return (
    <Screen>
      <Header
        eyebrow="Account & Craft"
        eyebrowClass="text-brass"
        title="Profile"
        right={
          <Tap onPress={() => open({ kind: 'profile' })} className="h-9 flex-row items-center gap-1.5 rounded-xl border border-hairline bg-card px-3">
            <Icon name="pencil" color={p.ink} size={14} />
            <Text className="font-sans-semi text-xs text-ink">Edit</Text>
          </Tap>
        }
      />

      <Card className="flex-row items-center gap-4 rounded-[24px] p-5">
        <View className="h-[74px] w-16 items-center justify-center rounded-t-[32px] rounded-b-xl border border-brass/50" style={{ backgroundColor: GLAZES[profile.crest].hex }}>
          <Text className="font-mono-bold text-lg text-cream">{initials(profile.name)}</Text>
          <View className="absolute -bottom-1.5 h-3 w-3 rotate-45 border-2 border-card bg-brass" />
        </View>
        <View className="flex-1">
          <Text numberOfLines={1} className="font-sans-bold text-lg text-ink">{profile.name}</Text>
          <Text numberOfLines={1} className="font-sans text-xs text-muted">{profile.bio}</Text>
          <View className="mt-2 flex-row flex-wrap gap-1.5">
            <Text className="overflow-hidden rounded bg-emerald-glaze/12 px-2 py-0.5 font-mono-bold text-[10px] text-good">Goal: {profile.weeklyGoal}d/wk</Text>
            <Text className="overflow-hidden rounded border border-hairline bg-well px-2 py-0.5 font-mono-bold text-[10px] text-ink">{totalCheckins(state)} Check-ins</Text>
          </View>
        </View>
      </Card>

      <Card className="gap-3">
        <View className="flex-row items-center justify-between">
          <Text className="font-sans-bold text-xs text-ink">Milestone Crests</Text>
          <Text className="font-mono text-[11px] text-muted">{crests.filter((c) => best >= c.days).length} / 3 Unlocked</Text>
        </View>
        <View className="flex-row gap-2.5">
          {crests.map((c) => {
            const unlocked = best >= c.days;
            return (
              <View key={c.label} className={cx('flex-1 items-center rounded-2xl border bg-well p-3', unlocked ? 'border-hairline' : 'border-dashed border-hairline opacity-60')}>
                <Svg width={32} height={32} viewBox="0 0 36 36">
                  <Rect x="4" y="4" width="28" height="28" rx="4" fill={unlocked ? c.color : 'none'} stroke={unlocked ? 'none' : p.muted} strokeWidth={1.5} />
                  <Polygon points="18,8 21,15 28,18 21,21 18,28 15,21 8,18 15,15" fill={unlocked ? '#FAF7F0' : 'none'} stroke={unlocked ? 'none' : p.muted} strokeWidth={1.2} />
                </Svg>
                <Text className="mt-2 text-center font-sans-bold text-[11px] text-ink">{c.label}</Text>
                <Text className={cx('text-[10px]', unlocked ? 'font-sans-medium text-good' : 'font-mono text-muted')}>{unlocked ? 'Unlocked' : `${best} / ${c.days}d`}</Text>
              </View>
            );
          })}
        </View>
      </Card>

      <Card className="overflow-hidden p-0">
        <Row icon="moon" color={p.cobalt} box="bg-majorelle/10 dark:bg-indigo-soft/15" title="Vacation / Rest Mode" subtitle="Pause streaks without losing progress">
          <Toggle label="Rest mode" tone="bg-majorelle" on={!!state.restSince} onPress={() => {
            showToast(state.restSince ? 'Rest Mode resumed' : 'Rest Mode enabled, streaks protected');
            toggleRest();
          }} />
        </Row>
        <Row icon="sun" color={p.brass} box="bg-brass/15" title="Atlas Night Theme" subtitle="Switch between limestone and dark slate">
          <Toggle label="Night theme" on={state.darkMode} onPress={toggleTheme} />
        </Row>
        <Row
          icon="bell"
          color={p.accent}
          box="bg-clay/10"
          title="Daily Reminders"
          subtitle={
            state.notifEnabled && remindersBlocked
              ? 'Notifications are blocked in system settings'
              : state.restSince
                ? 'Paused during Rest Mode'
                : `${profile.remAm} Morning & ${profile.remPm} Evening`
          }
        >
          <Toggle label="Daily reminders" on={state.notifEnabled} onPress={() => {
            showToast(state.notifEnabled ? 'Reminders muted' : 'Daily reminders enabled');
            toggleNotifications();
          }} />
        </Row>
        <View className="flex-row items-center gap-2 p-4">
          <Tap onPress={() => exportBackup(JSON.stringify(state, null, 2)).catch(() => showToast('Could not export backup'))} className="h-10 flex-1 flex-row items-center justify-center gap-1.5 rounded-xl border border-hairline">
            <Icon name="download" color={p.ink} size={14} />
            <Text className="font-sans-semi text-xs text-ink">Export JSON</Text>
          </Tap>
          <Tap onPress={askReset} className="h-10 justify-center rounded-xl border border-hairline px-3">
            <Text className="font-sans-medium text-xs text-muted">Reset</Text>
          </Tap>
        </View>
      </Card>
    </Screen>
  );
}
