import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useUI } from '@/store/ui';

import { Tap } from './ui';

/** Rendered at the root and inside each modal, since native modals cover the root. */
export function ToastHost() {
  const { toast, hideToast } = useUI();
  const insets = useSafeAreaInsets();
  if (!toast) return null;
  return (
    <View pointerEvents="box-none" className="absolute inset-x-6 z-50 items-center" style={{ top: insets.top + 8 }}>
      <View accessibilityLiveRegion="polite" className="flex-row items-center gap-3 rounded-xl bg-ink px-4 py-2.5 shadow-lg">
        <Text className="shrink font-sans-semi text-xs text-inverse">{toast.text}</Text>
        {toast.onUndo && (
          <Tap
            hitSlop={12}
            onPress={() => {
              const undo = toast.onUndo;
              hideToast();
              undo?.();
            }}
          >
            <Text className="font-sans-bold text-xs text-clay-bright underline">Undo</Text>
          </Tap>
        )}
      </View>
    </View>
  );
}
