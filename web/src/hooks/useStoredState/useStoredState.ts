import { useState } from 'react';

function read<T>(key: string, fallback: T, valid: (value: unknown) => value is T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    const value: unknown = JSON.parse(raw);
    return valid(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

/**
 * State kept in localStorage, so it survives a reload: where you were in a
 * cook, the planner's choices. A stored value `valid` rejects reads as `fallback`.
 */
export function useStoredState<T>(
  key: string,
  fallback: T,
  valid: (value: unknown) => value is T
): [T, (value: T) => void] {
  const [value, setValue] = useState(() => read(key, fallback, valid));
  const set = (next: T): void => {
    setValue(next);
    try {
      window.localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // Private mode or a full store: keep it for this visit only.
    }
  };
  return [value, set];
}

/** Read a stored value without subscribing, such as a cook's last step for a link. */
export function readStored<T>(key: string, fallback: T, valid: (value: unknown) => value is T): T {
  return read(key, fallback, valid);
}
