import { useUniwind } from 'uniwind';

import type { GlazeKey } from '@/lib/types';

/** Raw colors for SVG and native props, which take values rather than class names. */
export function usePalette() {
  const dark = useUniwind().theme === 'dark';
  return {
    dark,
    ink: dark ? '#F2ECE1' : '#191614',
    inverse: dark ? '#101218' : '#FAF7F0',
    muted: dark ? '#A8A29E' : '#746B60',
    faint: dark ? '#57534E' : '#D6D3D1',
    card: dark ? '#171A23' : '#FAF7F0',
    screen: dark ? '#101218' : '#F2ECE1',
    accent: dark ? '#DC6740' : '#B84A27',
    good: dark ? '#41A37D' : '#246E53',
    cobalt: dark ? '#608CE0' : '#183668',
    brass: '#C6923A',
    cream: '#FAF7F0',
  };
}

export const GLAZES: Record<GlazeKey, { hex: string; bg: string }> = {
  emerald: { hex: '#246E53', bg: 'bg-emerald-glaze/12' },
  clay: { hex: '#B84A27', bg: 'bg-clay/12' },
  majorelle: { hex: '#183668', bg: 'bg-majorelle/12 dark:bg-indigo-soft/15' },
  brass: { hex: '#C6923A', bg: 'bg-brass/15' },
};

export function useGlazeColor() {
  const p = usePalette();
  return (key: GlazeKey) => ({ emerald: p.good, clay: p.accent, majorelle: p.cobalt, brass: p.brass })[key] ?? p.accent;
}
