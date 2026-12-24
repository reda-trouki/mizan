import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';

import type { TimeWindow } from '@/lib/types';

export type Overlay =
  | { kind: 'habit'; id?: string; window?: TimeWindow }
  | { kind: 'profile' }
  | { kind: 'runner'; window: TimeWindow; queue: string[] }
  | null;

export type Toast = { text: string; onUndo?: () => void } | null;

function useUIValue() {
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [toast, setToast] = useState<Toast>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const hideToast = useCallback(() => setToast(null), []);
  const showToast = useCallback((text: string, onUndo?: () => void) => {
    clearTimeout(timer.current);
    setToast({ text, onUndo });
    timer.current = setTimeout(() => setToast(null), onUndo ? 3600 : 2100);
  }, []);
  const close = useCallback(() => setOverlay(null), []);

  return useMemo(() => ({ overlay, open: setOverlay, close, toast, showToast, hideToast }), [overlay, close, toast, showToast, hideToast]);
}

const UIContext = createContext<ReturnType<typeof useUIValue> | null>(null);

export function UIProvider({ children }: { children: ReactNode }) {
  return <UIContext.Provider value={useUIValue()}>{children}</UIContext.Provider>;
}

export function useUI() {
  const ui = useContext(UIContext);
  if (!ui) throw new Error('useUI must be used inside UIProvider');
  return ui;
}
