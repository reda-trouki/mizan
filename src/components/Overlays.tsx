import { useUI } from '@/store/ui';

import { HabitSheet } from './HabitSheet';
import { ProfileSheet } from './ProfileSheet';
import { Runner } from './Runner';
import { ToastHost } from './ToastHost';

export function Overlays() {
  const { overlay } = useUI();
  return (
    <>
      {overlay?.kind === 'habit' && <HabitSheet id={overlay.id} window={overlay.window} />}
      {overlay?.kind === 'profile' && <ProfileSheet />}
      {overlay?.kind === 'runner' && <Runner window={overlay.window} queue={overlay.queue} />}
      {!overlay && <ToastHost />}
    </>
  );
}
