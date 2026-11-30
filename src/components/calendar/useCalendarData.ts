"use client";

import { useCallback, useEffect, useState } from "react";
import type { CalendarData } from "./types";

// Resolves to null when the session is no longer valid.
async function fetchCalendar(startDate: string, endDate: string, category: string): Promise<CalendarData | null> {
  const params = new URLSearchParams({ startDate, endDate, category });
  const res = await fetch(`/api/calendar/summary?${params.toString()}`);
  if (res.status === 401) return null;
  if (!res.ok) throw new Error("Failed to load calendar");
  return (await res.json()) as CalendarData;
}

const LOAD_ERROR = "Unable to load your calendar. Please try again.";

interface Options {
  /** False until auth has resolved with a signed-in user. */
  enabled: boolean;
  startDate: string;
  endDate: string;
  category: string;
  onUnauthorized: () => void;
}

/** Loads calendar data for a date range. Fetches only in promise callbacks, ignoring results of superseded requests. */
export function useCalendarData({ enabled, startDate, endDate, category, onUnauthorized }: Options) {
  const key = `${startDate}|${endDate}|${category}`;
  const [loaded, setLoaded] = useState<{ key: string; data: CalendarData } | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    fetchCalendar(startDate, endDate, category)
      .then(data => {
        if (cancelled) return;
        if (data === null) {
          onUnauthorized();
          return;
        }
        setLoaded({ key, data });
        setLoadError(null);
      })
      .catch(err => {
        if (cancelled) return;
        console.error("Fetch calendar error:", err);
        setLoadError(LOAD_ERROR);
      });
    return () => {
      cancelled = true;
    };
  }, [enabled, key, startDate, endDate, category, onUnauthorized]);

  // Reloads from event handlers (mutations, retry).
  const reload = useCallback(async () => {
    try {
      const data = await fetchCalendar(startDate, endDate, category);
      if (data === null) {
        onUnauthorized();
        return;
      }
      setLoaded({ key, data });
      setLoadError(null);
    } catch (err) {
      console.error("Fetch calendar error:", err);
      setLoadError(LOAD_ERROR);
    }
  }, [key, startDate, endDate, category, onUnauthorized]);

  return {
    data: loaded?.data ?? null,
    /** True while the shown data belongs to a previous range or category. */
    isStale: loaded === null || loaded.key !== key,
    loadError,
    reload
  };
}
