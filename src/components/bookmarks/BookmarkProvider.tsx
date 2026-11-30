"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { BookmarkItemType } from "@/lib/bookmarks";

type LoadStatus = "loading" | "guest" | "ready" | "error";

interface BookmarkContextValue {
  status: LoadStatus;
  isBookmarked: (itemType: BookmarkItemType, itemId: string) => boolean;
  /** Add or remove a bookmark. Resolves to false when the request failed. */
  toggle: (itemType: BookmarkItemType, itemId: string) => Promise<boolean>;
}

const BookmarkContext = createContext<BookmarkContextValue | null>(null);

function keyOf(itemType: string, itemId: string): string {
  return `${itemType}:${itemId}`;
}

interface KeysResponse {
  bookmarks?: { itemType: string; itemId: string }[];
}

interface BookmarkProviderProps {
  /** Item types the buttons below this provider use. */
  types: readonly BookmarkItemType[];
  children: React.ReactNode;
}

/** Loads the signed-in user's bookmarks of the given types once and shares them with every BookmarkButton below. */
export function BookmarkProvider({ types, children }: BookmarkProviderProps) {
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [keys, setKeys] = useState<ReadonlySet<string>>(() => new Set());
  const typesParam = types.join(",");

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/bookmarks?view=keys&types=${encodeURIComponent(typesParam)}`)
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
        const data = (await res.json()) as KeysResponse;
        if (cancelled) return;
        setKeys(new Set((data.bookmarks ?? []).map(b => keyOf(b.itemType, b.itemId))));
        setStatus("ready");
      })
      .catch(() => {
        if (!cancelled) setStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, [typesParam]);

  const isBookmarked = useCallback(
    (itemType: BookmarkItemType, itemId: string) => keys.has(keyOf(itemType, itemId)),
    [keys]
  );

  const toggle = useCallback(
    async (itemType: BookmarkItemType, itemId: string) => {
      const adding = !keys.has(keyOf(itemType, itemId));
      try {
        const res = await fetch("/api/bookmarks", {
          method: adding ? "POST" : "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ itemType, itemId })
        });
        if (!res.ok) return false;
        setKeys(prev => {
          const next = new Set(prev);
          if (adding) next.add(keyOf(itemType, itemId));
          else next.delete(keyOf(itemType, itemId));
          return next;
        });
        return true;
      } catch {
        return false;
      }
    },
    [keys]
  );

  const value = useMemo(() => ({ status, isBookmarked, toggle }), [status, isBookmarked, toggle]);
  return <BookmarkContext.Provider value={value}>{children}</BookmarkContext.Provider>;
}

export function useBookmarks(): BookmarkContextValue {
  const ctx = useContext(BookmarkContext);
  if (!ctx) throw new Error("useBookmarks must be used inside BookmarkProvider");
  return ctx;
}
