// Pobiera dane co REFRESH_MS i podświetla wyniki, które przyszły w ostatnich HIGHLIGHT_MS.
import { useEffect, useRef, useState } from 'react';
import { fetchDashboard, REFRESH_MS } from './api.js';
import { newKeys } from './format.js';

const HIGHLIGHT_MS = 15000;

export const rankingKey = (row) => `${row.pid}:${row.ts}`;

// Zapisuje, do kiedy podświetlać nowe klucze, i zwraca te, które nadal mają być podświetlone.
function track(highlights, previous, current, now) {
  for (const key of newKeys(previous, current)) highlights.set(key, now + HIGHLIGHT_MS);
  for (const [key, until] of highlights) if (until <= now) highlights.delete(key);
  return new Set(current.filter((key) => highlights.has(key)));
}

export function useDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [updatedAt, setUpdatedAt] = useState(null);
  const [fresh, setFresh] = useState({ ranking: new Set(), recent: new Set() });
  const seen = useRef(null);
  const highlights = useRef({ ranking: new Map(), recent: new Map() });

  useEffect(() => {
    let active = true;
    let timer;

    async function load() {
      try {
        const next = await fetchDashboard();
        if (!active) return;
        const now = Date.now();
        const rankingKeys = next.ranking.map(rankingKey);
        const recentKeys = next.recent.map((row) => row.id);
        setFresh({
          ranking: track(highlights.current.ranking, seen.current?.ranking, rankingKeys, now),
          recent: track(highlights.current.recent, seen.current?.recent, recentKeys, now),
        });
        seen.current = { ranking: new Set(rankingKeys), recent: new Set(recentKeys) };
        setData(next);
        setError(null);
        setUpdatedAt(new Date());
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) timer = setTimeout(load, REFRESH_MS);
      }
    }

    load();
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, []);

  return { data, error, updatedAt, fresh };
}
