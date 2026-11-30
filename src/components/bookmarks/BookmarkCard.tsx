"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ExternalLink, NotebookPen, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Textarea } from "@/components/ui/Textarea";
import { BOOKMARK_TYPE_LABELS, NOTE_MAX_LENGTH, type ResolvedBookmarkItem } from "@/lib/bookmarks";

export interface SavedBookmark extends ResolvedBookmarkItem {
  bookmarkId: string;
  note: string;
  status: string | null;
}

interface BookmarkCardProps {
  bookmark: SavedBookmark;
  onRemove: (bookmark: SavedBookmark) => Promise<void>;
  /** Resolves to true when the note was saved. */
  onSaveNote: (bookmark: SavedBookmark, note: string) => Promise<boolean>;
}

/** One saved item with a link to it, a remove button and an editable private note. */
export function BookmarkCard({ bookmark, onRemove, onSaveNote }: BookmarkCardProps) {
  // null means the textarea shows the saved note. A string is an unsaved edit.
  const [draft, setDraft] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const open = draft !== null;
  const noteText = draft ?? bookmark.note;
  const inputId = `note-${bookmark.itemType}-${bookmark.itemId}`.replace(/[^a-zA-Z0-9_-]/g, "-");

  async function save() {
    if (draft === null) return;
    setSaving(true);
    setError(null);
    const ok = await onSaveNote(bookmark, draft);
    setSaving(false);
    if (ok) setDraft(null);
    else setError("Could not save the note. Try again.");
  }

  return (
    <Card padding="md" className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <Badge>{BOOKMARK_TYPE_LABELS[bookmark.itemType]}</Badge>
          <h2 className="text-sm font-bold text-heading">
            <Link href={bookmark.href} className="hover:underline">
              {bookmark.title}
            </Link>
          </h2>
          <p className="text-xs text-body">{bookmark.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => void onRemove(bookmark)}
          className="rounded-lg p-1.5 text-body hover:text-status-danger focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          aria-label={`Remove bookmark: ${bookmark.title}`}
        >
          <Trash2 aria-hidden="true" className="h-4 w-4" />
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs">
        {bookmark.status ? <span className="tabular-nums capitalize text-body">Status: {bookmark.status.replace("_", " ")}</span> : <span />}
        <span className="flex items-center gap-3">
          {bookmark.externalUrl && (
            <a
              href={bookmark.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-accent-hover hover:underline"
            >
              Open link
              <ExternalLink aria-hidden="true" className="h-3 w-3" />
            </a>
          )}
          {!open && (
            <button
              type="button"
              onClick={() => setDraft(bookmark.note)}
              className="inline-flex items-center gap-1 font-semibold text-accent-hover hover:underline"
            >
              <NotebookPen aria-hidden="true" className="h-3 w-3" />
              {bookmark.note ? "Edit note" : "Add note"}
            </button>
          )}
        </span>
      </div>

      {!open && bookmark.note && (
        <p className="whitespace-pre-wrap rounded-xl bg-surface-secondary p-3 text-xs text-heading">{bookmark.note}</p>
      )}

      {open && (
        <div className="space-y-2">
          <Textarea
            id={inputId}
            label="Private note"
            hint="Only you can see this note."
            rows={4}
            maxLength={NOTE_MAX_LENGTH}
            value={noteText}
            onChange={event => setDraft(event.target.value)}
            error={error ?? undefined}
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => setDraft(null)}>
              Cancel
            </Button>
            <Button type="button" size="sm" disabled={saving} onClick={() => void save()}>
              {saving ? "Saving..." : "Save note"}
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
}
