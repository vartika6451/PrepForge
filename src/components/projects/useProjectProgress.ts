"use client";

import { useCallback, useEffect, useState } from "react";
import type { ProjectStatus } from "@/lib/project-progress";

export type ProjectProgressLoadStatus = "loading" | "guest" | "ready" | "error";

export interface UserProjectProgress {
  projectId: string;
  status: ProjectStatus;
  notes: string;
  milestoneIds: string[];
}

interface ProgressListResponse {
  projects?: UserProjectProgress[];
}

interface ProgressUpdateResponse {
  projectId: string;
  status: ProjectStatus;
  notes: string;
}

interface MilestoneResponse {
  projectId: string;
  status: ProjectStatus;
  milestoneIds: string[];
}

export interface ProjectProgressState {
  loadStatus: ProjectProgressLoadStatus;
  /** Tracked projects by project id. A project with no entry is not started. */
  projects: Record<string, UserProjectProgress>;
  /** True while a save is in flight. */
  saving: boolean;
  error: string | null;
  setStatus: (projectId: string, status: ProjectStatus) => Promise<void>;
  saveNotes: (projectId: string, notes: string) => Promise<boolean>;
  toggleMilestone: (projectId: string, milestoneId: string, completed: boolean) => Promise<void>;
  remove: (projectId: string) => Promise<void>;
}

const SAVE_ERROR = "Could not save your progress. Try again.";

async function send(method: string, url: string, body: unknown): Promise<Response | null> {
  try {
    return await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
  } catch {
    return null;
  }
}

/** Loads the signed-in user's project progress and saves changes. Guests get loadStatus "guest". */
export function useProjectProgress(): ProjectProgressState {
  const [loadStatus, setLoadStatus] = useState<ProjectProgressLoadStatus>("loading");
  const [projects, setProjects] = useState<Record<string, UserProjectProgress>>({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/projects/progress")
      .then(async res => {
        if (cancelled) return;
        if (res.status === 401) {
          setLoadStatus("guest");
          return;
        }
        if (!res.ok) {
          setLoadStatus("error");
          return;
        }
        const data = (await res.json()) as ProgressListResponse;
        if (cancelled) return;
        const byId: Record<string, UserProjectProgress> = {};
        for (const item of data.projects ?? []) byId[item.projectId] = item;
        setProjects(byId);
        setLoadStatus("ready");
      })
      .catch(() => {
        if (!cancelled) setLoadStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const setStatus = useCallback(async (projectId: string, status: ProjectStatus) => {
    setSaving(true);
    setError(null);
    const res = await send("PUT", "/api/projects/progress", { projectId, status });
    if (!res || !res.ok) {
      setError(SAVE_ERROR);
      setSaving(false);
      return;
    }
    const data = (await res.json()) as ProgressUpdateResponse;
    setProjects(prev => ({
      ...prev,
      [projectId]: { projectId, status: data.status, notes: data.notes, milestoneIds: prev[projectId]?.milestoneIds ?? [] }
    }));
    setSaving(false);
  }, []);

  const saveNotes = useCallback(async (projectId: string, notes: string) => {
    setSaving(true);
    setError(null);
    const res = await send("PUT", "/api/projects/progress", { projectId, notes });
    if (!res || !res.ok) {
      setError(SAVE_ERROR);
      setSaving(false);
      return false;
    }
    const data = (await res.json()) as ProgressUpdateResponse;
    setProjects(prev => ({
      ...prev,
      [projectId]: { projectId, status: data.status, notes: data.notes, milestoneIds: prev[projectId]?.milestoneIds ?? [] }
    }));
    setSaving(false);
    return true;
  }, []);

  const toggleMilestone = useCallback(async (projectId: string, milestoneId: string, completed: boolean) => {
    setSaving(true);
    setError(null);
    const res = await send("PUT", "/api/projects/milestones", { projectId, milestoneId, completed });
    if (!res || !res.ok) {
      setError(SAVE_ERROR);
      setSaving(false);
      return;
    }
    const data = (await res.json()) as MilestoneResponse;
    setProjects(prev => ({
      ...prev,
      [projectId]: {
        projectId,
        status: data.status,
        notes: prev[projectId]?.notes ?? "",
        milestoneIds: data.milestoneIds
      }
    }));
    setSaving(false);
  }, []);

  const remove = useCallback(async (projectId: string) => {
    setSaving(true);
    setError(null);
    const res = await send("DELETE", "/api/projects/progress", { projectId });
    if (!res || !res.ok) {
      setError(SAVE_ERROR);
      setSaving(false);
      return;
    }
    setProjects(prev => {
      const next = { ...prev };
      delete next[projectId];
      return next;
    });
    setSaving(false);
  }, []);

  return { loadStatus, projects, saving, error, setStatus, saveNotes, toggleMilestone, remove };
}
