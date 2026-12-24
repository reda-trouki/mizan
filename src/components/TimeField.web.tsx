import { useEffect, useState } from 'react';
import { TextInput, View } from 'react-native';

export function TimeField({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  return (
    <View className="flex-1">
      <TextInput
        accessibilityLabel={label}
        value={text}
        onChangeText={(t) => {
          setText(t);
          if (/^([01]\d|2[0-3]):[0-5]\d$/.test(t)) onChange(t);
        }}
        onBlur={() => setText(value)}
        className="h-10 rounded-xl border border-hairline bg-card text-center font-mono-bold text-base text-ink"
      />
    </View>
  );
}
