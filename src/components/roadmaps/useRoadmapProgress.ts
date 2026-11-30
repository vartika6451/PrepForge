"use client";

import { useCallback, useEffect, useState } from "react";

export type RoadmapProgressStatus = "loading" | "guest" | "ready" | "error";

interface ProgressResponse {
  progress?: Record<string, string[]>;
}

export interface RoadmapProgressState {
  status: RoadmapProgressStatus;
  /** Completed topic ids by roadmap id. */
  progress: Record<string, string[]>;
  /** Id of the topic whose save is in flight, as "roadmapId:topicId". */
  pending: string | null;
  error: string | null;
  toggle: (roadmapId: string, topicId: string, completed: boolean) => Promise<void>;
}

/** Loads the signed-in user's roadmap progress and saves topic toggles. Guests get status "guest". */
export function useRoadmapProgress(): RoadmapProgressState {
  const [status, setStatus] = useState<RoadmapProgressStatus>("loading");
  const [progress, setProgress] = useState<Record<string, string[]>>({});
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/roadmaps/progress")
      .then(async res => {
        if (cancelled) return;
        if (res.status === 401) {
          setStatus("guest");
          return;
        }
        if (!res.ok) {
          setStatus("error");
          return;
        }
        const data = (await res.json()) as ProgressResponse;
        if (cancelled) return;
        setProgress(data.progress ?? {});
        setStatus("ready");
      })
      .catch(() => {
        if (!cancelled) setStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const toggle = useCallback(async (roadmapId: string, topicId: string, completed: boolean) => {
    setPending(`${roadmapId}:${topicId}`);
    setError(null);
    try {
      const res = await fetch("/api/roadmaps/progress", {
        method: completed ? "POST" : "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roadmapId, topicId })
      });
      if (!res.ok) {
        setError("Could not save your progress. Try again.");
        return;
      }
      setProgress(prev => {
        const current = new Set(prev[roadmapId] ?? []);
        if (completed) current.add(topicId);
        else current.delete(topicId);
        return { ...prev, [roadmapId]: [...current] };
      });
    } catch {
      setError("Could not save your progress. Check your connection and try again.");
    } finally {
      setPending(null);
    }
  }, []);

  return { status, progress, pending, error, toggle };
}
