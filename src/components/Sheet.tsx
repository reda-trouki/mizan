import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ToastHost } from './ToastHost';
import { Eyebrow, Tap } from './ui';

export function Sheet({ eyebrow, eyebrowClass, title, onClose, footer, children }: { eyebrow: string; eyebrowClass?: string; title: string; onClose: () => void; footer: ReactNode; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <KeyboardAvoidingView behavior={Platform.OS === 'web' ? undefined : 'padding'} className="flex-1 justify-end bg-black/50" style={{ paddingTop: insets.top + 24 }}>
        <Pressable accessibilityLabel="Close" onPress={onClose} className="absolute inset-0" />
        <View className="max-h-full shrink overflow-hidden rounded-t-[28px] border-t border-hairline bg-card">
          <View className="border-b border-hairline px-5 py-3">
            <View className="mb-3 h-1 w-9 self-center rounded-full bg-hairline" />
            <View className="flex-row items-center justify-between">
              <View>
                <Eyebrow className={eyebrowClass}>{eyebrow}</Eyebrow>
                <Text className="font-sans-bold text-base text-ink">{title}</Text>
              </View>
              <Tap onPress={onClose} hitSlop={8} className="rounded-lg border border-hairline px-2.5 py-1.5">
                <Text className="font-sans-semi text-xs text-muted">Cancel</Text>
              </Tap>
            </View>
          </View>
          <ScrollView className="shrink" keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 20, gap: 16 }}>
            {children}
          </ScrollView>
          <View className="flex-row gap-2 border-t border-hairline px-4 pt-3" style={{ paddingBottom: Math.max(insets.bottom, 16) }}>
            {footer}
          </View>
        </View>
      </KeyboardAvoidingView>
      <ToastHost />
    </Modal>
  );
}
