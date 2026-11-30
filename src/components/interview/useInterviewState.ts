"use client";

import { useCallback, useEffect, useState } from "react";
import type { InterviewQuestionState, InterviewStateMap } from "@/lib/interview-progress";

export type InterviewStateStatus = "loading" | "guest" | "ready" | "error";

interface StateResponse {
  items?: InterviewStateMap;
}

interface BookmarkResponse {
  isBookmarked?: boolean;
}

interface RevisedResponse {
  revisedCount?: number;
  lastRevisedAt?: string | null;
}

const EMPTY_STATE: InterviewQuestionState = {
  status: "not_started",
  isBookmarked: false,
  revisedCount: 0,
  lastRevisedAt: null
};

export interface InterviewState {
  status: InterviewStateStatus;
  items: InterviewStateMap;
  /** Id of the question whose save is in flight. */
  pendingId: string | null;
  error: string | null;
  toggleBookmark: (questionId: string) => Promise<void>;
  markRevised: (questionId: string) => Promise<void>;
  toggleMastered: (questionId: string, mastered: boolean) => Promise<void>;
}

/** Loads the signed-in user's interview question state and saves bookmark, revised and mastered changes. */
export function useInterviewState(userId: string | null): InterviewState {
  const [loaded, setLoaded] = useState<{ status: "loading" | "ready" | "error"; items: InterviewStateMap }>({
    status: "loading",
    items: {}
  });
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    fetch("/api/interview-questions/progress")
      .then(async res => {
        if (cancelled) return;
        if (!res.ok) {
          setLoaded({ status: "error", items: {} });
          return;
        }
        const data = (await res.json()) as StateResponse;
        if (cancelled) return;
        setLoaded({ status: "ready", items: data.items ?? {} });
      })
      .catch(() => {
        if (!cancelled) setLoaded({ status: "error", items: {} });
      });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const patchItem = useCallback((questionId: string, patch: Partial<InterviewQuestionState>) => {
    setLoaded(prev => ({
      ...prev,
      items: {
        ...prev.items,
        [questionId]: { ...EMPTY_STATE, ...prev.items[questionId], ...patch }
      }
    }));
  }, []);

  const send = useCallback(
    async (questionId: string, request: () => Promise<boolean>, failure: string) => {
      setPendingId(questionId);
      setError(null);
      try {
        const ok = await request();
        if (!ok) setError(failure);
      } catch {
        setError("Check your connection and try again.");
      } finally {
        setPendingId(null);
      }
    },
    []
  );

  const toggleBookmark = useCallback(
    (questionId: string) =>
      send(
        questionId,
        async () => {
          const res = await fetch(`/api/questions/${questionId}/bookmark`, { method: "POST" });
          if (!res.ok) return false;
          const data = (await res.json()) as BookmarkResponse;
          patchItem(questionId, { isBookmarked: Boolean(data.isBookmarked) });
          return true;
        },
        "Could not update the bookmark."
      ),
    [send, patchItem]
  );

  const markRevised = useCallback(
    (questionId: string) =>
      send(
        questionId,
        async () => {
          const res = await fetch("/api/interview-questions/progress", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ questionId })
          });
          if (!res.ok) return false;
          const data = (await res.json()) as RevisedResponse;
          patchItem(questionId, {
            revisedCount: data.revisedCount ?? 1,
            lastRevisedAt: data.lastRevisedAt ?? new Date().toISOString()
          });
          return true;
        },
        "Could not mark the question as revised."
      ),
    [send, patchItem]
  );

  const toggleMastered = useCallback(
    (questionId: string, mastered: boolean) =>
      send(
        questionId,
        async () => {
          const status = mastered ? "mastered" : "not_started";
          const res = await fetch(`/api/questions/${questionId}/progress`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status, scheduleRevision: mastered })
          });
          if (!res.ok) return false;
          patchItem(questionId, { status });
          return true;
        },
        "Could not update your progress."
      ),
    [send, patchItem]
  );

  const status: InterviewStateStatus = userId ? loaded.status : "guest";
  const items = userId ? loaded.items : {};

  return { status, items, pendingId, error, toggleBookmark, markRevised, toggleMastered };
}
