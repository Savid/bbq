import { useSyncExternalStore } from 'react';
import { DEFAULT_FUEL, FUELS, isFuelKey, type Fuel, type FuelKey } from '@/lib/guide/fuel';

const KEY = 'bbq:fuel';
const listeners = new Set<() => void>();
/** Set when localStorage can't keep it. */
let memory: FuelKey | undefined;

function read(): FuelKey {
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(KEY) ?? 'null');
    return isFuelKey(value) ? value : DEFAULT_FUEL;
  } catch {
    return DEFAULT_FUEL;
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  // Another tab changing it.
  window.addEventListener('storage', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
}

function write(key: string): void {
  if (!isFuelKey(key)) return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(key));
    memory = undefined;
  } catch {
    // Private mode or a full store: it still changes, for this visit.
    memory = key;
  }
  for (const listener of listeners) listener();
}

/**
 * The fuel you're burning, kept for the whole site: every cook, amount and
 * lighting time follows it, and every page that shows it changes together.
 */
export function useFuel(): [Fuel, (key: string) => void] {
  const key = useSyncExternalStore(
    subscribe,
    () => memory ?? read(),
    () => DEFAULT_FUEL
  );
  return [FUELS[key], write];
}
