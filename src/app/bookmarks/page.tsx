"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Bookmark } from "lucide-react";
import { Skeleton } from "@/components/ui/Skeleton";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { StateMessage } from "@/components/ui/StateMessage";
import { Input } from "@/components/ui/Input";
import { BookmarkCard, type SavedBookmark } from "@/components/bookmarks/BookmarkCard";
import { useAuth } from "@/context/AuthContext";
import {
  BOOKMARK_ITEM_TYPES,
  BOOKMARK_TYPE_LABELS,
  matchesBookmarkSearch,
  type BookmarkItemType
} from "@/lib/bookmarks";

type TypeFilter = "all" | BookmarkItemType;

async function loadBookmarks(): Promise<SavedBookmark[]> {
  const res = await fetch("/api/bookmarks?view=all");
  if (!res.ok) {
    throw new Error("Failed to load bookmarks");
  }
  const json = (await res.json()) as { bookmarks?: SavedBookmark[] };
  return json.bookmarks ?? [];
}

export default function BookmarksPage() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();

  const [bookmarks, setBookmarks] = useState<SavedBookmark[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [search, setSearch] = useState("");

  // Reloader for event handlers (retry).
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

  const handleRemove = useCallback(async (bookmark: SavedBookmark) => {
    setActionError(null);
    try {
      const res = await fetch("/api/bookmarks", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemType: bookmark.itemType, itemId: bookmark.itemId })
      });
      if (!res.ok) throw new Error("Remove failed");
      setBookmarks(prev => prev.filter(b => b.bookmarkId !== bookmark.bookmarkId));
    } catch (err) {
      console.error(err);
      setActionError("Unable to remove the bookmark. Please try again.");
    }
  }, []);

  const handleSaveNote = useCallback(async (bookmark: SavedBookmark, note: string) => {
    try {
      const res = await fetch("/api/notes", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemType: bookmark.itemType, itemId: bookmark.itemId, body: note })
      });
      if (!res.ok) return false;
      const saved = (await res.json()) as { note: string };
      setBookmarks(prev => prev.map(b => (b.bookmarkId === bookmark.bookmarkId ? { ...b, note: saved.note } : b)));
      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  }, []);

  const counts = useMemo(() => {
    const result: Partial<Record<BookmarkItemType, number>> = {};
    for (const b of bookmarks) result[b.itemType] = (result[b.itemType] ?? 0) + 1;
    return result;
  }, [bookmarks]);

  const visible = useMemo(
    () =>
      bookmarks.filter(
        b => (typeFilter === "all" || b.itemType === typeFilter) && matchesBookmarkSearch(b, search)
      ),
    [bookmarks, typeFilter, search]
  );

  return (
    <Container className="py-8 md:py-10 space-y-8">
      <PageHeader
        eyebrow="Saved items"
        title="Bookmarks"
        description="Questions, learning resources, projects and topics you saved. Add private notes to any of them."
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
            <Button type="button" onClick={() => void fetchBookmarks()} size="sm">
              Retry
            </Button>
          }
        />
      ) : (
        <div className="space-y-6">
          <div className="space-y-4">
            <Input
              id="bookmark-search"
              label="Search bookmarks"
              type="search"
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder="Search titles and notes"
            />
            <div role="group" aria-label="Filter by type" className="flex flex-wrap gap-1.5">
              {(["all", ...BOOKMARK_ITEM_TYPES] as const).map(type => {
                const label = type === "all" ? "All" : BOOKMARK_TYPE_LABELS[type];
                const count = type === "all" ? bookmarks.length : (counts[type] ?? 0);
                return (
                  <button
                    key={type}
                    type="button"
                    aria-pressed={typeFilter === type}
                    onClick={() => setTypeFilter(type)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                      typeFilter === type
                        ? "bg-accent text-accent-text"
                        : "border border-border bg-surface text-body hover:text-heading"
                    }`}
                  >
                    {label} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          {actionError && (
            <p role="alert" className="rounded-xl border border-status-danger p-3 text-xs text-status-danger">
              {actionError}
            </p>
          )}

          {bookmarks.length === 0 ? (
            <EmptyState
              icon={<Bookmark className="h-8 w-8" />}
              title="No bookmarks yet"
              description="Use the bookmark icon on a question, learning resource, project or roadmap topic to save it here."
              action={
                <Button href="/projects" variant="secondary" size="sm">
                  Browse projects
                </Button>
              }
            />
          ) : visible.length === 0 ? (
            <EmptyState
              icon={<Bookmark className="h-8 w-8" />}
              title="No matching bookmarks"
              description="Try a different search or type filter."
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {visible.map(b => (
                <BookmarkCard key={b.bookmarkId} bookmark={b} onRemove={handleRemove} onSaveNote={handleSaveNote} />
              ))}
            </div>
          )}
        </div>
      )}
    </Container>
  );
}
