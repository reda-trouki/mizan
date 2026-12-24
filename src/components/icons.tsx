import type { ReactNode } from 'react';
import Svg, { Circle, Line, Path, Polygon, Polyline, Rect } from 'react-native-svg';

import type { IconKey } from '@/lib/types';

const SHAPES = {
  water: <Path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />,
  sun: (
    <>
      <Circle cx="12" cy="12" r="4" />
      <Path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </>
  ),
  focus: (
    <>
      <Circle cx="12" cy="12" r="9" />
      <Circle cx="12" cy="12" r="3" />
    </>
  ),
  book: <Path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />,
  walk: (
    <>
      <Path d="M13 4v6l3.5 3.5L15 20" />
      <Path d="M10 10l-3 4v6" />
      <Circle cx="13" cy="4" r="1.5" />
      <Path d="M7 10l3-2 3 2 3-1" />
    </>
  ),
  phone: (
    <>
      <Rect x="7" y="2" width="10" height="20" rx="2" />
      <Line x1="12" y1="18" x2="12.01" y2="18" />
    </>
  ),
  mind: <Polygon points="12 2 15 9 22 12 15 15 12 22 9 15 2 12 9 9" />,
  fitness: <Path d="M6.5 6.5h11M6.5 17.5h11M3 10v4M21 10v4M6 8v8M18 8v8" />,
  moon: <Path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />,
  sunrise: <Path d="M12 2v4M5.2 9.2l1.4 1.4M18.8 9.2l-1.4 1.4M2 18h20M7 18a5 5 0 0 1 10 0" />,
  eye: (
    <>
      <Path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <Circle cx="12" cy="12" r="3" />
    </>
  ),
  pencil: (
    <>
      <Path d="M12 20h9" />
      <Path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
    </>
  ),
  plus: <Path d="M12 5v14M5 12h14" />,
  close: <Path d="M18 6L6 18M6 6l12 12" />,
  check: <Polyline points="20 6 9 17 4 12" />,
  bell: (
    <>
      <Path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <Path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </>
  ),
  download: (
    <>
      <Path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <Polyline points="7 10 12 15 17 10" />
      <Line x1="12" y1="15" x2="12" y2="3" />
    </>
  ),
  home: (
    <>
      <Path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <Polyline points="9 22 9 12 15 12 15 22" />
    </>
  ),
  chart: <Path d="M18 20V10M12 20V4M6 20v-6" />,
  stacks: (
    <>
      <Rect x="3" y="4" width="18" height="4" rx="1" />
      <Rect x="3" y="10" width="18" height="4" rx="1" />
      <Rect x="3" y="16" width="18" height="4" rx="1" />
    </>
  ),
  user: (
    <>
      <Path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <Circle cx="12" cy="7" r="4" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof SHAPES;

export const HABIT_ICONS: IconKey[] = ['water', 'sun', 'focus', 'book', 'walk', 'phone', 'mind', 'fitness'];

export function Icon({ name, color, size = 18, strokeWidth = 1.75 }: { name: IconName; color: string; size?: number; strokeWidth?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
      {SHAPES[name] ?? SHAPES.sun}
    </Svg>
  );
}
