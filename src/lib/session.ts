// Session persistence: answers and derived results survive a reload or a trip to Myntra and back.
// sessionStorage is cleared when the tab is closed. Photos and face landmarks are never stored.
import { useEffect, useState } from 'react';

const PREFIX = 'roop:v1:';
const store: Storage | null = (() => {
  try {
    const s = window.sessionStorage;
    s.setItem(`${PREFIX}probe`, '1');
    s.removeItem(`${PREFIX}probe`);
    return s;
  } catch {
    return null; // private mode or storage disabled: the app still works, just without restore
  }
})();

export function readSession<T>(key: string): T | null {
  try {
    const raw = store?.getItem(PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function writeSession(key: string, value: unknown) {
  try {
    if (value === null || value === undefined) store?.removeItem(PREFIX + key);
    else store?.setItem(PREFIX + key, JSON.stringify(value));
  } catch { /* quota or disabled: ignore */ }
}

/** useState that also lives in sessionStorage (when enabled). */
export function useSessionState<T>(key: string, initial: T, enabled = true) {
  const [value, setValue] = useState<T>(() => (enabled ? readSession<T>(key) ?? initial : initial));
  useEffect(() => { if (enabled) writeSession(key, value); }, [key, value, enabled]);
  return [value, setValue] as const;
}

export function clearSession() {
  if (!store) return;
  Object.keys(store).filter((k) => k.startsWith(PREFIX)).forEach((k) => store.removeItem(k));
}
