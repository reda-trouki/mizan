import DateTimePicker from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Platform, Text, View } from 'react-native';

import { fromMinutes, toMinutes } from '@/lib/dates';

import { usePalette } from './theme';
import { Tap } from './ui';

export function TimeField({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  const p = usePalette();
  const [open, setOpen] = useState(false);
  const date = new Date();
  date.setHours(Math.floor(toMinutes(value) / 60), toMinutes(value) % 60, 0, 0);

  const picker = (
    <DateTimePicker
      value={date}
      mode="time"
      is24Hour
      display={Platform.OS === 'ios' ? 'compact' : 'default'}
      themeVariant={p.dark ? 'dark' : 'light'}
      accentColor={p.accent}
      onValueChange={(_, d) => {
        setOpen(false);
        onChange(fromMinutes(d.getHours() * 60 + d.getMinutes()));
      }}
      onDismiss={() => setOpen(false)}
    />
  );

  if (Platform.OS === 'ios') return <View className="h-10 flex-1 items-center justify-center">{picker}</View>;

  return (
    <View className="flex-1">
      <Tap accessibilityLabel={label} onPress={() => setOpen(true)} className="h-10 items-center justify-center rounded-xl border border-hairline bg-card">
        <Text className="font-mono-bold text-base text-ink">{value}</Text>
      </Tap>
      {open && picker}
    </View>
  );
}
