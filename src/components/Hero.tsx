import { Text, View } from 'react-native';
import Svg, { Circle, Defs, G, Path, Pattern, Polygon, Rect } from 'react-native-svg';

import { usePalette } from './theme';
import { cx } from './ui';

const PETALS = [
  '50,50 43,32 50,12 57,32', '50,50 57,32 77,23 68,43', '50,50 68,43 88,50 68,57', '50,50 68,57 77,77 57,68',
  '50,50 57,68 50,88 43,68', '50,50 43,68 23,77 32,57', '50,50 32,57 12,50 32,43', '50,50 32,43 23,23 43,32',
];

export function Hero({ done, total }: { done: number; total: number }) {
  const p = usePalette();
  const ratio = total ? done / total : 0;
  const lit = Math.round(ratio * PETALS.length);
  const complete = total > 0 && done === total;

  return (
    <View className="overflow-hidden rounded-[24px] border border-brass/30 bg-hero p-5">
      <View pointerEvents="none" className="absolute inset-0 opacity-[0.07]">
        <Svg width="100%" height="100%">
          <Defs>
            <Pattern id="zellij" width="32" height="32" patternUnits="userSpaceOnUse">
              <Path d="M16 0 L32 16 L16 32 L0 16 Z" fill="none" stroke={p.cream} strokeWidth="0.8" />
              <Circle cx="16" cy="16" r="5" fill="none" stroke={p.brass} strokeWidth="0.7" />
            </Pattern>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#zellij)" />
        </Svg>
      </View>

      <View className="flex-row items-center justify-between gap-4">
        <View className="flex-1">
          <Text className="font-sans-semi text-[10px] uppercase tracking-[1.5px] text-brass">Daily Progress</Text>
          <View className="mt-1 flex-row items-baseline gap-1.5">
            <Text className="font-mono-bold text-[34px] text-cream">{done}</Text>
            <Text className="font-sans-medium text-sm text-cream/60">/ {total} habits</Text>
          </View>
          <Text className="mt-1 font-sans text-xs leading-5 text-cream/75">
            {complete
              ? "All facets glazed. Today's pattern is complete."
              : total === 0
                ? 'Nothing scheduled today. Enjoy the space.'
                : 'Complete your daily habits to glaze all eight geometric facets.'}
          </Text>
        </View>

        <View className="h-[94px] w-[80px] items-center justify-center">
          <Svg width={80} height={94} viewBox="0 0 80 94" style={{ position: 'absolute' }}>
            <Path d="M4 92 V42 C4 20 22 8 40 2 C58 8 76 20 76 42 V92 Z" fill="rgba(255,255,255,0.05)" stroke={p.brass} strokeOpacity={0.45} strokeWidth={1.2} />
          </Svg>
          <Svg width={56} height={56} viewBox="0 0 100 100">
            <G stroke={p.brass} strokeWidth={1.4} strokeLinejoin="round">
              {PETALS.map((points, i) => (
                <Polygon key={points} points={points} fill={i < lit ? (i % 2 === 0 ? '#C6923A' : '#B84A27') : 'rgba(255,255,255,0.06)'} />
              ))}
            </G>
            <Rect x="45" y="45" width="10" height="10" rotation={45} origin="50, 50" fill={complete ? '#246E53' : '#183668'} stroke={p.brass} strokeWidth={1.4} />
          </Svg>
        </View>
      </View>

      <View className="mt-4 flex-row gap-1">
        {Array.from({ length: 10 }, (_, i) => (
          <View key={i} className={cx('h-1.5 flex-1 rounded-[2px]', i < Math.round(ratio * 10) ? 'bg-brass' : 'bg-white/15')} />
        ))}
      </View>
    </View>
  );
}
