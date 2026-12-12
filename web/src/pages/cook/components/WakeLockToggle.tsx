import { useEffect, useRef, useState, type JSX } from 'react';

/**
 * Keeps the screen awake while you cook, where the browser allows it. The
 * browser drops the lock when the tab is hidden; it comes back on return.
 */
export function WakeLockToggle({ initial = false }: { initial?: boolean }): JSX.Element | null {
  const [on, setOn] = useState(initial);
  const lockRef = useRef<WakeLockSentinel | null>(null);
  const supported = typeof navigator !== 'undefined' && 'wakeLock' in navigator;

  useEffect(() => {
    if (!on || !supported) return;
    let cancelled = false;
    const request = (): void => {
      navigator.wakeLock
        .request('screen')
        .then(sentinel => {
          if (cancelled) void sentinel.release();
          else lockRef.current = sentinel;
        })
        .catch(() => setOn(false));
    };
    const onVisible = (): void => {
      if (document.visibilityState === 'visible') request();
    };
    request();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisible);
      void lockRef.current?.release();
      lockRef.current = null;
    };
  }, [on, supported]);

  if (!supported) return null;
  return (
    <label className="flex cursor-pointer items-center gap-1.5 text-caption text-muted">
      <input type="checkbox" checked={on} onChange={e => setOn(e.target.checked)} className="size-3.5 accent-accent" />
      Keep the screen on
    </label>
  );
}
