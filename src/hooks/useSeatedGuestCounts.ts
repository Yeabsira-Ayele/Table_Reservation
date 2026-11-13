'use client';

import { useEffect, useState } from 'react';
import { humanizeApiError } from '@/lib/api';
import { getSeatedGuestCounts } from '@/lib/seatedGuestsApi';

const REFRESH_INTERVAL_MS = 15_000;
const EMPTY_COUNTS: Readonly<Record<string, number>> = {};

interface SeatedGuestResult {
  date: string;
  counts: Readonly<Record<string, number>>;
  error: string | null;
}

function sameCounts(
  left: Readonly<Record<string, number>>,
  right: Readonly<Record<string, number>>,
): boolean {
  const leftIds = Object.keys(left);
  const rightIds = Object.keys(right);
  return leftIds.length === rightIds.length &&
    leftIds.every((id) => left[id] === right[id]);
}

export function useSeatedGuestCounts(date: string) {
  const [result, setResult] = useState<SeatedGuestResult | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    let inFlight = false;
    const refresh = async () => {
      if (!date || inFlight) return;
      inFlight = true;
      try {
        const counts = await getSeatedGuestCounts(date);
        if (active) {
          setResult((current) => {
            if (
              current?.date === date &&
              current.error === null &&
              sameCounts(current.counts, counts)
            ) return current;
            return { date, counts, error: null };
          });
        }
      } catch (cause: unknown) {
        if (active) {
          setResult((current) => ({
            date,
            counts: current?.date === date ? current.counts : {},
            error: humanizeApiError(cause),
          }));
        }
      } finally {
        inFlight = false;
      }
    };

    void refresh();
    const interval = window.setInterval(() => void refresh(), REFRESH_INTERVAL_MS);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [attempt, date]);

  const current = result?.date === date ? result : null;
  return {
    counts: current && Object.keys(current.counts).length > 0 ? current.counts : EMPTY_COUNTS,
    error: current?.error ?? null,
    loading: Boolean(date) && current === null,
    retry: () => setAttempt((value) => value + 1),
  };
}
