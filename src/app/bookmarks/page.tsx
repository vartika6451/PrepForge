"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bookmark, ExternalLink } from "lucide-react";
import { Skeleton } from "@/components/ui/Skeleton";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { StateMessage } from "@/components/ui/StateMessage";
import { useAuth } from "@/context/AuthContext";

interface BookmarkItem {
  bookmark_id?: string;
  id: string;
  title: string;
  type?: string;
  category?: string;
  user_status?: string;
  external_url?: string;
}

async function loadBookmarks(): Promise<BookmarkItem[]> {
  const res = await fetch("/api/bookmarks");
  if (!res.ok) {
    throw new Error("Failed to load bookmarks");
  }
  const json = await res.json();
  return json.bookmarks || [];
}

export default function BookmarksPage() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();

  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [removeError, setRemoveError] = useState<string | null>(null);

  // Reloader for event handlers (remove, retry).
  const fetchBookmarks = useCallback(async () => {
    try {
      setBookmarks(await loadBookmarks());
      setLoadError(null);
    } catch (err) {
      console.error(err);
      setLoadError("Unable to load your bookmarks. Please try again.");
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push("/login");
      return;
    }
    let cancelled = false;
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
        if (!cancelled) setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, [user, authLoading, router]);

  async function handleRemoveBookmark(qId: string) {
    setRemoveError(null);
    try {
      const res = await fetch(`/api/questions/${qId}/bookmark`, { method: "POST" });
      if (res.ok) {
        void fetchBookmarks();
      } else {
        setRemoveError("Unable to remove the bookmark. Please try again.");
      }
    } catch (err) {
      console.error(err);
      setRemoveError("Unable to remove the bookmark. Please try again.");
    }
  }

  return (
    <Container className="py-8 md:py-10 space-y-8">
      <PageHeader
        eyebrow="Saved questions"
        title="Bookmarks"
        description="Questions and patterns you saved for later. Remove a bookmark any time."
        actions={
          <Button href="/revisions" variant="secondary" size="sm">
            Revisions
          </Button>
        }
      />

      {authLoading || !loaded ? (
        <div role="status" aria-busy="true" aria-label="Loading" className="space-y-3">
          {[1, 2, 3].map(i => (
            <Skeleton key={i} className="h-20" />
          ))}
        </div>
      ) : loadError ? (
        <StateMessage
          tone="error"
          title="Unable to display bookmarks"
          description={loadError}
          action={
            <Button
              type="button"
              onClick={() => void fetchBookmarks()}
              size="sm"
            >
              Retry
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {removeError && (
            <p
              role="alert"
              className="md:col-span-2 p-3 rounded-xl border border-status-danger text-status-danger text-xs"
            >
              {removeError}
            </p>
          )}
          {bookmarks.length === 0 ? (
            <EmptyState
              className="md:col-span-2"
              icon={<Bookmark className="h-8 w-8" />}
              title="No bookmarked questions yet"
              description="Click the bookmark icon on any DSA pattern or interview question to save it to your personal library."
              action={
                <Button href="/interview-questions" variant="secondary" size="sm">
                  Browse interview questions
                </Button>
              }
            />
          ) : (
            bookmarks.map(b => (
              <div
                key={b.bookmark_id ?? b.id}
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
                  <h2 className="text-sm font-bold text-heading">{b.title}</h2>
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
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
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
    </Container>
  );
}
