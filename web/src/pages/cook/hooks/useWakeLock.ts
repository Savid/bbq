import { useEffect } from 'react';

/** Whether this browser can keep the screen awake. */
export const canWakeLock = (): boolean => typeof navigator !== 'undefined' && 'wakeLock' in navigator;

/**
 * Keeps the screen awake while `on`, where the browser allows it. The
 * browser drops the lock when the tab is hidden; it comes back on return.
 */
export function useWakeLock(on: boolean): void {
  useEffect(() => {
    if (!on || !canWakeLock()) return;
    let cancelled = false;
    let lock: WakeLockSentinel | null = null;
    const request = (): void => {
      navigator.wakeLock
        .request('screen')
        .then(sentinel => {
          if (cancelled) void sentinel.release();
          else lock = sentinel;
        })
        .catch(() => undefined);
    };
    const onVisible = (): void => {
      if (document.visibilityState === 'visible') request();
    };
    request();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisible);
      void lock?.release();
    };
  }, [on]);
}
