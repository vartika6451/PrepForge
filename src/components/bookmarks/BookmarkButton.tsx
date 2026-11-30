"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Bookmark, BookmarkCheck } from "lucide-react";
import type { BookmarkItemType } from "@/lib/bookmarks";
import { useBookmarks } from "./BookmarkProvider";

interface BookmarkButtonProps {
  itemType: BookmarkItemType;
  itemId: string;
  /** Accessible name of the item, e.g. the resource title. */
  label: string;
  /** Show the text "Save" / "Saved" next to the icon. */
  showText?: boolean;
}

/** Bookmark toggle. Signed-out visitors get a sign-in link instead. Must be inside a BookmarkProvider. */
export function BookmarkButton({ itemType, itemId, label, showText = false }: BookmarkButtonProps) {
  const { status, isBookmarked, toggle } = useBookmarks();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const saved = isBookmarked(itemType, itemId);
  const Icon = saved ? BookmarkCheck : Bookmark;
  const className =
    "inline-flex items-center gap-1 rounded-lg p-1.5 text-xs font-semibold text-body transition hover:text-heading focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

  if (status === "guest") {
    return (
      <Link href="/login" className={className} aria-label={`Sign in to bookmark ${label}`}>
        <Bookmark aria-hidden="true" className="h-4 w-4" />
        {showText && <span>Sign in to save</span>}
      </Link>
    );
  }

  async function handleClick() {
    setBusy(true);
    setFailed(false);
    const ok = await toggle(itemType, itemId);
    setFailed(!ok);
    setBusy(false);
  }

  return (
    <button
      type="button"
      onClick={() => void handleClick()}
      disabled={busy || status === "loading"}
      aria-pressed={saved}
      aria-label={`${saved ? "Remove bookmark" : "Bookmark"}: ${label}`}
      className={`${className} ${saved ? "text-accent-hover" : ""}`}
    >
      <Icon aria-hidden="true" className="h-4 w-4" />
      {showText && <span>{failed ? "Try again" : saved ? "Saved" : "Save"}</span>}
    </button>
  );
}
