// Progress persistence: answers and derived results survive a reload, a trip to a shop, or the
// phone killing the tab in the background. Kept on this device for 24 hours (localStorage, with an
// expiry), cleared by "Start over". Photos and face landmarks are never stored.
import { useEffect, useState } from 'react';

const PREFIX = 'roop:v1:';
const TTL_MS = 24 * 60 * 60 * 1000;

function probe(s: Storage | undefined): Storage | null {
  try {
    if (!s) return null;
    s.setItem(`${PREFIX}probe`, '1');
    s.removeItem(`${PREFIX}probe`);
    return s;
  } catch {
    return null;
  }
}
// localStorage survives the browser killing the page; sessionStorage is the fallback; else memory only.
const store: Storage | null = (() => {
  try { return probe(window.localStorage) ?? probe(window.sessionStorage); } catch { return null; }
})();

export function readSession<T>(key: string): T | null {
  try {
    const raw = store?.getItem(PREFIX + key);
    if (!raw) return null;
    const { v, t } = JSON.parse(raw) as { v: T; t: number };
    if (!t || Date.now() - t > TTL_MS) { store?.removeItem(PREFIX + key); return null; }
    return v;
  } catch {
    return null;
  }
}

export function writeSession(key: string, value: unknown) {
  try {
    if (value === null || value === undefined) store?.removeItem(PREFIX + key);
    else store?.setItem(PREFIX + key, JSON.stringify({ v: value, t: Date.now() }));
  } catch { /* quota or disabled: ignore */ }
}

/** useState that is also kept on the device (when enabled). */
export function useSessionState<T>(key: string, initial: T, enabled = true) {
  const [value, setValue] = useState<T>(() => (enabled ? readSession<T>(key) ?? initial : initial));
  useEffect(() => { if (enabled) writeSession(key, value); }, [key, value, enabled]);
  return [value, setValue] as const;
}

export function clearSession() {
  if (!store) return;
  Object.keys(store).filter((k) => k.startsWith(PREFIX)).forEach((k) => store.removeItem(k));
}
