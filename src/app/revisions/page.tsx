"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  RotateCcw,
  Bookmark,
  ExternalLink,
  Check
} from "lucide-react";
import { Skeleton } from "@/components/ui/Skeleton";
import { StateMessage } from "@/components/ui/StateMessage";
import { useAuth } from "@/context/AuthContext";
import { toLocalDateString } from "@/lib/dates";

interface RevisionItem {
  id: string;
  is_completed: boolean;
  scheduled_date: string;
  question_title: string;
  question_type?: string;
  question_difficulty?: string;
  question_url?: string;
  repetition_number?: number;
  notes?: string;
}

interface BookmarkItem {
  bookmark_id?: string;
  id: string;
  title: string;
  type?: string;
  category?: string;
  user_status?: string;
  external_url?: string;
}

interface RevisionCounts {
  overdue_count?: number;
  upcoming_count?: number;
  completed_count?: number;
}

// Resolves to null when the session is no longer valid.
async function loadRevisions(
  filter: string
): Promise<{ revisions: RevisionItem[]; counts: RevisionCounts } | null> {
  const res = await fetch(`/api/revisions?filter=${filter}`);
  if (res.status === 401) return null;
  if (!res.ok) {
    throw new Error("Failed to load revisions");
  }
  const json = await res.json();
  return { revisions: json.revisions || [], counts: json.counts || {} };
}

async function loadBookmarks(): Promise<BookmarkItem[]> {
  const res = await fetch("/api/bookmarks");
  if (!res.ok) {
    throw new Error("Failed to load bookmarks");
  }
  const json = await res.json();
  return json.bookmarks || [];
}

export default function RevisionsPage() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();

  const [activeTab, setActiveTab] = useState<"revisions" | "bookmarks">("revisions");
  const [filter, setFilter] = useState("all"); // all, upcoming, overdue, completed
  const [revisions, setRevisions] = useState<RevisionItem[]>([]);
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [counts, setCounts] = useState<RevisionCounts>({ overdue_count: 0, upcoming_count: 0, completed_count: 0 });

  const [revisionsLoaded, setRevisionsLoaded] = useState(false);
  const [bookmarksLoaded, setBookmarksLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Reloaders for event handlers (mutations, retry).
  const fetchRevisions = useCallback(async () => {
    try {
      const result = await loadRevisions(filter);
      if (result === null) {
        router.push("/login");
        return;
      }
      setRevisions(result.revisions);
      setCounts(result.counts);
      setLoadError(null);
    } catch (err) {
      console.error(err);
      setLoadError("Unable to load your revisions. Please try again.");
    } finally {
      setRevisionsLoaded(true);
    }
  }, [filter, router]);

  const fetchBookmarks = useCallback(async () => {
    try {
      setBookmarks(await loadBookmarks());
      setLoadError(null);
    } catch (err) {
      console.error(err);
      setLoadError("Unable to load your bookmarks. Please try again.");
    } finally {
      setBookmarksLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push("/login");
      return;
    }
    let cancelled = false;
    if (activeTab === "revisions") {
      loadRevisions(filter)
        .then(result => {
          if (cancelled) return;
          if (result === null) {
            router.push("/login");
            return;
          }
          setRevisions(result.revisions);
          setCounts(result.counts);
          setLoadError(null);
        })
        .catch(err => {
          if (cancelled) return;
          console.error(err);
          setLoadError("Unable to load your revisions. Please try again.");
        })
        .finally(() => {
          if (!cancelled) setRevisionsLoaded(true);
        });
    } else {
      loadBookmarks()
        .then(items => {
          if (cancelled) return;
          setBookmarks(items);
          setLoadError(null);
        })
        .catch(err => {
          if (cancelled) return;
          console.error(err);
          setLoadError("Unable to load your bookmarks. Please try again.");
        })
        .finally(() => {
          if (!cancelled) setBookmarksLoaded(true);
        });
    }
    return () => {
      cancelled = true;
    };
  }, [user, authLoading, router, activeTab, filter]);

  async function handleCompleteRevision(id: string) {
    try {
      const res = await fetch(`/api/revisions/${id}/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scheduleNext: true })
      });
      if (res.ok) fetchRevisions();
    } catch (err) {
      console.error(err);
    }
  }

  async function handleRemoveBookmark(qId: string) {
    try {
      const res = await fetch(`/api/questions/${qId}/bookmark`, { method: "POST" });
      if (res.ok) fetchBookmarks();
    } catch (err) {
      console.error(err);
    }
  }

  const todayStr = toLocalDateString();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="p-6 sm:p-8 rounded-2xl border border-border bg-surface shadow-sm space-y-2">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-secondary border border-border text-accent-hover text-xs font-medium">
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Spaced Repetition & Bookmarks</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-heading tracking-tight">
          Revision Queue & Saved Bank
        </h1>
        <p className="text-xs sm:text-sm text-body max-w-2xl">
          Cement your problem-solving memory with automated spaced repetition reminders (+3, +7, +14 days) and review bookmarked questions.
        </p>
      </div>

      {/* Tabs Switcher: Revisions vs Bookmarks */}
      <div className="flex items-center justify-between border-b border-border pb-3 flex-wrap gap-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-pressed={activeTab === "revisions"}
            onClick={() => setActiveTab("revisions")}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition flex items-center gap-2 ${
              activeTab === "revisions"
                ? "bg-accent text-white shadow-md"
                : "bg-surface text-body hover:text-heading"
            }`}
          >
            <RotateCcw className="w-4 h-4" />
            <span>Spaced Revisions</span>
          </button>

          <button
            type="button"
            aria-pressed={activeTab === "bookmarks"}
            onClick={() => setActiveTab("bookmarks")}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition flex items-center gap-2 ${
              activeTab === "bookmarks"
                ? "bg-accent text-white shadow-md"
                : "bg-surface text-body hover:text-heading"
            }`}
          >
            <Bookmark className="w-4 h-4" />
            <span>Bookmarked ({bookmarks.length})</span>
          </button>
        </div>

        {/* Revisions Filter pills */}
        {activeTab === "revisions" && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-pressed={filter === "all"}
              onClick={() => setFilter("all")}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                filter === "all" ? "bg-surface-secondary text-accent-hover" : "text-body hover:text-heading"
              }`}
            >
              All
            </button>
            <button
              type="button"
              aria-pressed={filter === "upcoming"}
              onClick={() => setFilter("upcoming")}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                filter === "upcoming" ? "bg-surface-secondary text-accent-hover" : "text-body hover:text-heading"
              }`}
            >
              Upcoming ({counts.upcoming_count})
            </button>
            <button
              type="button"
              aria-pressed={filter === "overdue"}
              onClick={() => setFilter("overdue")}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                filter === "overdue" ? "bg-surface-secondary text-status-danger" : "text-body hover:text-heading"
              }`}
            >
              Overdue ({counts.overdue_count})
            </button>
            <button
              type="button"
              aria-pressed={filter === "completed"}
              onClick={() => setFilter("completed")}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                filter === "completed" ? "bg-surface-secondary text-status-success" : "text-body hover:text-heading"
              }`}
            >
              Done ({counts.completed_count})
            </button>
          </div>
        )}
      </div>

      {/* Content Area */}
      {authLoading || !(activeTab === "revisions" ? revisionsLoaded : bookmarksLoaded) ? (
        <div role="status" aria-busy="true" aria-label="Loading" className="space-y-3">
          {[1, 2, 3].map(i => (
            <Skeleton key={i} className="h-20" />
          ))}
        </div>
      ) : loadError ? (
        <StateMessage
          tone="error"
          title="Unable to display this list"
          description={loadError}
          action={
            <button
              type="button"
              onClick={() => void (activeTab === "revisions" ? fetchRevisions() : fetchBookmarks())}
              className="px-4 py-2 rounded-xl bg-accent hover:bg-accent-hover text-white text-xs font-semibold"
            >
              Retry
            </button>
          }
        />
      ) : activeTab === "revisions" ? (
        <div className="space-y-3">
          {revisions.length === 0 ? (
            <StateMessage
              title="No revisions due in this filter"
              description="When you solve DSA problems or technical questions, schedule a revision to review here!"
            />
          ) : (
            revisions.map(rev => {
              const isOverdue = !rev.is_completed && rev.scheduled_date < todayStr;
              return (
                <div
                  key={rev.id}
                  className={`p-4 rounded-xl border transition flex items-center justify-between gap-4 ${
                    rev.is_completed
                      ? "bg-surface-secondary border-border opacity-75"
                      : isOverdue
                      ? "bg-surface-secondary border-border"
                      : "bg-surface border-border hover:border-accent"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs sm:text-sm font-bold text-heading">
                        {rev.question_title}
                      </span>
                      <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-surface-secondary text-accent-hover border border-border uppercase">
                        {rev.question_type}
                      </span>
                      <span
                        className={`text-[10px] font-mono px-1.5 py-0.2 rounded ${
                          rev.question_difficulty === "Easy"
                            ? "bg-surface-secondary text-status-success"
                            : rev.question_difficulty === "Medium"
                            ? "bg-surface-secondary text-status-warning"
                            : "bg-surface-secondary text-status-danger"
                        }`}
                      >
                        {rev.question_difficulty}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 mt-1.5 text-xs text-body font-mono">
                      <span className={isOverdue ? "text-status-danger font-bold" : ""}>
                        Due: {rev.scheduled_date}
                      </span>
                      <span>•</span>
                      <span>Repetition #{rev.repetition_number || 1}</span>
                      {rev.notes && (
                        <>
                          <span>•</span>
                          <span className="truncate max-w-xs text-body">{rev.notes}</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    {rev.question_url && (
                      <a
                        href={rev.question_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-lg bg-surface border border-border text-body hover:text-heading"
                        aria-label={`Open external problem link: ${rev.question_title}`}
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}

                    {!rev.is_completed && (
                      <button
                        type="button"
                        onClick={() => handleCompleteRevision(rev.id)}
                        className="px-3 py-1.5 rounded-lg bg-status-success hover:bg-status-success text-white text-xs font-semibold flex items-center gap-1 shadow-sm"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Reviewed</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      ) : (
        /* Bookmarks Tab */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {bookmarks.length === 0 ? (
            <StateMessage
              className="col-span-2"
              title="No bookmarked questions yet"
              description="Click the bookmark icon on any DSA pattern or interview question to save it to your personal library."
            />
          ) : (
            bookmarks.map(b => (
              <div
                key={b.bookmark_id}
                className="p-4 rounded-xl border border-border bg-surface flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-surface-secondary text-accent-hover uppercase">
                      {b.type} • {b.category}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveBookmark(b.id)}
                      className="text-body hover:text-status-danger p-1"
                      aria-label={`Remove bookmark: ${b.title}`}
                    >
                      <span aria-hidden="true">✕</span>
                    </button>
                  </div>
                  <h4 className="text-sm font-bold text-heading">{b.title}</h4>
                </div>

                <div className="pt-2 border-t border-border flex items-center justify-between text-xs">
                  <span className="font-mono text-body capitalize">Status: {b.user_status}</span>
                  {b.external_url ? (
                    <a
                      href={b.external_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-accent-hover hover:underline flex items-center gap-1"
                    >
                      <span>Problem Link</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ) : (
                    <Link href="/core-cs" className="text-accent-hover hover:underline">
                      View in Core CS
                    </Link>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
