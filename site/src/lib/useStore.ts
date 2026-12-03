import { useCallback, useEffect, useState } from 'react';
import { emptyStore, prune, readStore, type Store } from './changes';
import { PAGES } from './pages';

const KEY = 'texada-list-of-pages';

/** Edits, kept in this browser. `saved` is false when the browser refuses to store them. */
export function useStore() {
  const [store, setStore] = useState<Store>(emptyStore);
  const [ready, setReady] = useState(false);
  const [saved, setSaved] = useState(true);

  useEffect(() => {
    let text: string | null = null;
    try { text = localStorage.getItem(KEY); } catch { setSaved(false); }
    setStore(prune(readStore(text), PAGES));
    setReady(true);
    const other = (e: StorageEvent) => { if (e.key === KEY || e.key === null) setStore(prune(readStore(e.newValue), PAGES)); };
    window.addEventListener('storage', other);
    return () => window.removeEventListener('storage', other);
  }, []);

  const update = useCallback((change: (s: Store) => Store) => {
    setStore((now) => {
      const next = change(now);
      try {
        const empty = !Object.keys(next.edits).length && !next.added.length && !next.name;
        if (empty) localStorage.removeItem(KEY);
        else localStorage.setItem(KEY, JSON.stringify(next));
        setSaved(true);
      } catch { setSaved(false); }
      return next;
    });
  }, []);

  return { store, update, ready, saved };
}
