import { useCallback, useEffect, useRef, useState } from 'react';
import { DisasterItem } from '../types/disaster';
import { fetchLiveEvents } from '../lib/liveEvents';

const FORCE_COOLDOWN_MS = 60 * 1000;

export function useLiveEvents(enabled: boolean) {
  const [events, setEvents] = useState<DisasterItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [fetchedAt, setFetchedAt] = useState<number | null>(null);
  const loadedRef = useRef(false);
  const lastForcedRef = useRef(0);

  const load = useCallback(async (force = false) => {
    // Enfriamiento: un refresco forzado salta la caché de 10 min, así que se limita a 1/min
    if (force) {
      const now = Date.now();
      if (now - lastForcedRef.current < FORCE_COOLDOWN_MS) return;
      lastForcedRef.current = now;
    }
    setLoading(true);
    try {
      const result = await fetchLiveEvents(force);
      setEvents(result.events);
      setErrors(result.errors);
      setFetchedAt(result.fetchedAt);
      loadedRef.current = true;
    } catch {
      setErrors(['No se pudo cargar la capa en vivo']);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (enabled && !loadedRef.current) {
      void load(false);
    }
  }, [enabled, load]);

  return { events, loading, errors, fetchedAt, refresh: () => load(true) };
}
