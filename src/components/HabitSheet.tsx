import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';

import { fromMinutes, toMinutes, windowFor } from '@/lib/dates';
import { newId } from '@/lib/seed';
import type { GlazeKey, IconKey, TimeWindow } from '@/lib/types';
import { useStore } from '@/store/store';
import { useUI } from '@/store/ui';

import { HABIT_ICONS, Icon } from './icons';
import { Sheet } from './Sheet';
import { GLAZES, usePalette } from './theme';
import { TimeField } from './TimeField';
import { cx, Eyebrow, Field, Tap, Toggle } from './ui';

const IDEAS: { title: string; icon: IconKey; time: string; target: string }[] = [
  { title: 'Stretch 10m', icon: 'walk', time: '07:30', target: '10 min' },
  { title: 'Meditate', icon: 'mind', time: '08:00', target: '10 min' },
  { title: 'Zero Sugar', icon: 'water', time: '12:00', target: 'All day' },
  { title: 'Journal', icon: 'book', time: '21:15', target: '3 lines' },
];
const PRESETS = ['07:00', '09:00', '13:00', '18:00', '21:00'];
const WINDOW_DEFAULTS: Record<TimeWindow, string> = { Morning: '08:00', Midday: '13:00', Evening: '20:30' };

function Chip({ label, active, onPress, mono }: { label: string; active: boolean; onPress: () => void; mono?: boolean }) {
  return (
    <Tap onPress={onPress} accessibilityState={{ selected: active }} className={cx('flex-1 items-center rounded-lg border py-2', active ? 'border-ink bg-ink' : 'border-hairline bg-card')}>
      <Text className={cx('text-[11px]', mono ? 'font-mono' : 'font-sans-medium', active ? 'text-inverse' : 'text-ink')}>{label}</Text>
    </Tap>
  );
}

export function HabitSheet({ id, window }: { id?: string; window?: TimeWindow }) {
  const { state, today, addHabits, saveHabit, removeHabit, insertHabit } = useStore();
  const { close, showToast } = useUI();
  const p = usePalette();
  const editing = state.habits.find((h) => h.id === id);

  const [form, setForm] = useState(() => {
    const time = editing?.time ?? WINDOW_DEFAULTS[window ?? 'Midday'];
    return {
      title: editing?.title ?? '',
      target: editing?.target ?? '',
      icon: editing?.icon ?? ('water' as IconKey),
      glaze: editing?.glaze ?? ('clay' as GlazeKey),
      days: editing?.days ?? Array<boolean>(7).fill(true),
      remind: editing?.remind ?? true,
      time,
      window: editing?.window ?? windowFor(time),
    };
  });
  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }));
  const setTime = (time: string) => set({ time, window: windowFor(time) });

  const submit = () => {
    const title = form.title.trim();
    if (!title) return showToast('Enter a habit name');
    const data = { ...form, title, target: form.target.trim() };
    if (editing) {
      saveHabit({ ...editing, ...data });
      showToast('Habit updated');
    } else {
      addHabits([{ ...data, id: newId(), createdAt: today, done: {} }]);
      showToast(`Scheduled at ${form.time}`);
    }
    close();
  };

  const remove = () => {
    if (!editing) return;
    const index = state.habits.indexOf(editing);
    removeHabit(editing.id);
    close();
    showToast('Habit deleted', () => {
      insertHabit(editing, index);
      showToast('Habit restored');
    });
  };

  const toggleDay = (i: number) => {
    if (form.days[i] && form.days.filter(Boolean).length === 1) return showToast('Select at least one day');
    set({ days: form.days.map((on, j) => (j === i ? !on : on)) });
  };

  return (
    <Sheet
      eyebrow={editing ? 'Modify Tile' : 'Craft New Tile'}
      eyebrowClass="text-accent"
      title={editing ? 'Edit Habit' : 'Create Habit'}
      onClose={close}
      footer={
        <>
          {editing && (
            <Tap onPress={remove} className="h-12 justify-center rounded-xl border border-clay/40 px-4">
              <Text className="font-sans-semi text-sm text-accent">Delete</Text>
            </Tap>
          )}
          <Tap onPress={submit} className="h-12 flex-1 items-center justify-center rounded-xl bg-clay">
            <Text className="font-sans-semi text-sm text-white">{editing ? 'Save Changes' : 'Place Habit Tile'}</Text>
          </Tap>
        </>
      }
    >
      <View className="gap-2">
        <Eyebrow>Habit Name</Eyebrow>
        <Field value={form.title} onChangeText={(title) => set({ title })} placeholder="e.g., Meditate for 10 minutes" className="h-11" returnKeyType="done" maxLength={60} />
        {!editing && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 6 }}>
            {IDEAS.map((idea) => (
              <Tap key={idea.title} onPress={() => set({ ...idea, window: windowFor(idea.time) })} className="rounded-md border border-hairline bg-well px-2.5 py-1.5">
                <Text className="font-sans text-[11px] text-muted">{idea.title}</Text>
              </Tap>
            ))}
          </ScrollView>
        )}
      </View>

      <View className="gap-3 rounded-2xl border border-hairline bg-well p-3.5">
        <View className="flex-row items-center justify-between">
          <Eyebrow>Scheduled Hour</Eyebrow>
          <Text className="overflow-hidden rounded bg-clay/12 px-2 py-0.5 font-mono-bold text-[10px] text-accent">{form.window}</Text>
        </View>
        <View className="flex-row items-center gap-2">
          <Tap onPress={() => setTime(fromMinutes(toMinutes(form.time) - 15))} className="h-10 justify-center rounded-xl border border-hairline bg-card px-3">
            <Text className="font-mono-bold text-xs text-ink">-15m</Text>
          </Tap>
          <TimeField label="Scheduled time" value={form.time} onChange={setTime} />
          <Tap onPress={() => setTime(fromMinutes(toMinutes(form.time) + 15))} className="h-10 justify-center rounded-xl border border-hairline bg-card px-3">
            <Text className="font-mono-bold text-xs text-ink">+15m</Text>
          </Tap>
        </View>
        <View className="flex-row gap-1.5">
          {PRESETS.map((t) => <Chip key={t} mono label={t} active={form.time === t} onPress={() => setTime(t)} />)}
        </View>
        <View className="flex-row gap-1.5 border-t border-hairline pt-3">
          {(['Morning', 'Midday', 'Evening'] as const).map((w) => (
            <Chip key={w} label={w} active={form.window === w} onPress={() => set({ window: w, time: WINDOW_DEFAULTS[w] })} />
          ))}
        </View>
      </View>

      <View className="gap-2">
        <View className="flex-row items-center justify-between">
          <Eyebrow>Repeat Days</Eyebrow>
          <View className="flex-row gap-3">
            <Tap hitSlop={8} onPress={() => set({ days: Array(7).fill(true) })}>
              <Text className="font-sans-semi text-[11px] text-accent">Every day</Text>
            </Tap>
            <Tap hitSlop={8} onPress={() => set({ days: [true, true, true, true, true, false, false] })}>
              <Text className="font-sans-semi text-[11px] text-muted">Weekdays</Text>
            </Tap>
          </View>
        </View>
        <View className="flex-row gap-1.5">
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((label, i) => (
            <Tap key={i} onPress={() => toggleDay(i)} accessibilityState={{ selected: form.days[i] }} className={cx('h-9 flex-1 items-center justify-center rounded-xl border', form.days[i] ? 'border-clay bg-clay' : 'border-hairline bg-well')}>
              <Text className={cx('font-mono-bold text-xs', form.days[i] ? 'text-white' : 'text-muted')}>{label}</Text>
            </Tap>
          ))}
        </View>
      </View>

      <View className="gap-2">
        <Eyebrow>Daily Goal (Optional)</Eyebrow>
        <View className="flex-row items-center gap-2">
          <Field value={form.target} onChangeText={(target) => set({ target })} placeholder="e.g., 20 min, 2 L, 15 pages" className="h-10 flex-1" maxLength={20} />
          {[15, 30].map((n) => (
            <Tap key={n} onPress={() => set({ target: `${n} min` })} className="h-10 justify-center rounded-xl border border-hairline bg-well px-2.5">
              <Text className="font-mono text-[11px] text-ink">{n}m</Text>
            </Tap>
          ))}
        </View>
      </View>

      <View className="gap-2">
        <Eyebrow>Icon</Eyebrow>
        <View className="flex-row gap-1.5">
          {HABIT_ICONS.map((icon) => (
            <Tap key={icon} accessibilityLabel={`${icon} icon`} accessibilityState={{ selected: form.icon === icon }} onPress={() => set({ icon })} className={cx('h-9 flex-1 items-center justify-center rounded-xl border', form.icon === icon ? 'border-ink bg-ink' : 'border-hairline bg-well')}>
              <Icon name={icon} color={form.icon === icon ? p.inverse : p.muted} size={17} />
            </Tap>
          ))}
        </View>
      </View>

      <View className="flex-row items-center justify-between">
        <Eyebrow>Ceramic Glaze</Eyebrow>
        <GlazePicker value={form.glaze} onChange={(glaze) => set({ glaze })} />
      </View>

      <View className="flex-row items-center justify-between rounded-xl border border-hairline bg-well px-3.5 py-3">
        <View className="flex-row items-center gap-2.5">
          <Icon name="bell" color={p.brass} size={16} />
          <Text className="font-sans-medium text-xs text-ink">Remind me at {form.time}</Text>
        </View>
        <Toggle label="Habit reminder" on={form.remind} onPress={() => set({ remind: !form.remind })} />
      </View>
    </Sheet>
  );
}

export function GlazePicker({ value, onChange }: { value: GlazeKey; onChange: (k: GlazeKey) => void }) {
  return (
    <View className="flex-row gap-3">
      {(Object.keys(GLAZES) as GlazeKey[]).map((key) => (
        <Tap key={key} accessibilityLabel={`${key} glaze`} accessibilityState={{ selected: value === key }} onPress={() => onChange(key)} hitSlop={5} className={cx('rounded-[11px] border-2 p-0.5', value === key ? 'border-ink' : 'border-transparent opacity-75')}>
          <View className="h-7 w-7 items-center justify-center rounded-lg" style={{ backgroundColor: GLAZES[key].hex }}>
            {value === key && <View className="h-1.5 w-1.5 rotate-45 bg-white" />}
          </View>
        </Tap>
      ))}
    </View>
  );
}
