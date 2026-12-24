import { useState } from 'react';
import { Text, View } from 'react-native';

import { useStore } from '@/store/store';
import { useUI } from '@/store/ui';

import { GlazePicker } from './HabitSheet';
import { Sheet } from './Sheet';
import { TimeField } from './TimeField';
import { Eyebrow, Field, Tap } from './ui';

export function ProfileSheet() {
  const { state, saveProfile } = useStore();
  const { close, showToast } = useUI();
  const [form, setForm] = useState(state.profile);
  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }));
  const step = (d: number) => set({ weeklyGoal: Math.min(7, Math.max(1, form.weeklyGoal + d)) });

  const save = () => {
    const name = form.name.trim();
    if (!name) return showToast('Please enter your name');
    saveProfile({ ...form, name, bio: form.bio.trim() || 'Consistent daily habits' });
    close();
    showToast('Profile updated');
  };

  return (
    <Sheet
      eyebrow="Personalize"
      eyebrowClass="text-brass"
      title="Edit Profile"
      onClose={close}
      footer={
        <Tap onPress={save} className="h-12 flex-1 items-center justify-center rounded-xl bg-ink">
          <Text className="font-sans-semi text-sm text-inverse">Save Profile</Text>
        </Tap>
      }
    >
      <View className="gap-1.5">
        <Eyebrow>Full Name</Eyebrow>
        <Field value={form.name} onChangeText={(name) => set({ name })} placeholder="Your name" className="h-11" maxLength={40} />
      </View>
      <View className="gap-1.5">
        <Eyebrow>Focus Motto</Eyebrow>
        <Field value={form.bio} onChangeText={(bio) => set({ bio })} placeholder="Short personal intention" className="h-11" maxLength={60} />
      </View>
      <View className="flex-row items-center justify-between">
        <Eyebrow>Arch Crest Glaze</Eyebrow>
        <GlazePicker value={form.crest} onChange={(crest) => set({ crest })} />
      </View>
      <View className="flex-row items-center justify-between rounded-2xl border border-hairline bg-well p-3.5">
        <View>
          <Text className="font-sans-bold text-xs text-ink">Weekly Target</Text>
          <Text className="font-sans text-[11px] text-muted">Active days per week</Text>
        </View>
        <View className="flex-row items-center gap-2">
          <Tap accessibilityLabel="Fewer days" onPress={() => step(-1)} className="h-9 w-9 items-center justify-center rounded-lg border border-hairline bg-card">
            <Text className="font-mono-bold text-ink">-</Text>
          </Tap>
          <Text className="w-10 text-center font-mono-bold text-sm text-ink">{form.weeklyGoal}d</Text>
          <Tap accessibilityLabel="More days" onPress={() => step(1)} className="h-9 w-9 items-center justify-center rounded-lg border border-hairline bg-card">
            <Text className="font-mono-bold text-ink">+</Text>
          </Tap>
        </View>
      </View>
      <View className="gap-2.5 rounded-2xl border border-hairline bg-well p-3.5">
        <Eyebrow>Default Check-In Reminders</Eyebrow>
        <View className="flex-row gap-2.5">
          {([['Morning', 'remAm'], ['Evening', 'remPm']] as const).map(([label, key]) => (
            <View key={key} className="flex-1 gap-1">
              <Text className="font-sans text-[11px] text-muted">{label}</Text>
              <View className="flex-row">
                <TimeField label={`${label} reminder`} value={form[key]} onChange={(v) => set({ [key]: v })} />
              </View>
            </View>
          ))}
        </View>
      </View>
    </Sheet>
  );
}
