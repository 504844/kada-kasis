import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiGame, Game } from '../types';
import { transformApiGame } from './useGameTransformation';

const ENDPOINT = '/api/scoreboard';
const POLL_MS = 15_000;

/**
 * Polls the scoreboard while the page is visible; pauses in the background
 * and refetches immediately when the user comes back.
 */
export function useGameApi() {
  const [games, setGames] = useState<Game[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const lastJson = useRef('');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const controller = useRef<AbortController | null>(null);

  const fetchNow = useCallback(async () => {
    if (timer.current) clearTimeout(timer.current);
    controller.current?.abort();
    const ac = new AbortController();
    controller.current = ac;
    setRefreshing(true);

    try {
      const res = await fetch(ENDPOINT, { signal: ac.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      if (text !== lastJson.current) {
        lastJson.current = text;
        const data = JSON.parse(text);
        const raw: ApiGame[] = Array.isArray(data?.games) ? data.games : [];
        setGames(raw.map(transformApiGame));
      }
      setError(null);
    } catch (e) {
      if ((e as Error).name === 'AbortError') return;
      setError('Nepavyko atnaujinti rezultatų');
    } finally {
      if (!ac.signal.aborted) {
        setRefreshing(false);
        if (document.visibilityState === 'visible') {
          timer.current = setTimeout(fetchNow, POLL_MS);
        }
      }
    }
  }, []);

  useEffect(() => {
    fetchNow();
    const onVisibility = () => {
      if (document.visibilityState === 'visible') fetchNow();
      else if (timer.current) clearTimeout(timer.current);
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      if (timer.current) clearTimeout(timer.current);
      controller.current?.abort();
    };
  }, [fetchNow]);

  return { games, error, refreshing, refresh: fetchNow };
}
