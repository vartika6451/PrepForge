"use client";

import React, { useEffect, useId, useRef } from "react";

interface ModalProps {
  /** Visible heading. Omit when the children render their own heading with `titleId`. */
  title?: string;
  /** Id of the heading element when `title` is omitted. */
  titleId?: string;
  onClose: () => void;
  children: React.ReactNode;
  /** Tailwind max-width class for the dialog panel. */
  widthClassName?: string;
  /** Extra classes for the dialog panel. */
  className?: string;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Accessible modal dialog. Mount it only while open: on mount focus moves
 * into the dialog, Escape closes it, Tab is kept inside, and on unmount focus
 * returns to the element that opened it.
 */
export function Modal({
  title,
  titleId: externalTitleId,
  onClose,
  children,
  widthClassName = "max-w-md",
  className = "p-6 space-y-4",
}: ModalProps) {
  const generatedId = useId();
  const titleId = externalTitleId ?? generatedId;
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const panel = panelRef.current;
    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const first = panel?.querySelector<HTMLElement>(FOCUSABLE);
    (first ?? panel)?.focus();

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (e.key !== "Tab" || !panel) return;
      const items = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (items.length === 0) {
        e.preventDefault();
        return;
      }
      const firstItem = items[0];
      const lastItem = items[items.length - 1];
      if (e.shiftKey && document.activeElement === firstItem) {
        e.preventDefault();
        lastItem.focus();
      } else if (!e.shiftKey && document.activeElement === lastItem) {
        e.preventDefault();
        firstItem.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previouslyFocused?.focus();
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-heading/60">
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`w-full ${widthClassName} rounded-2xl border border-border bg-surface focus:outline-none ${className}`}
      >
        {title && (
          <h3 id={titleId} className="text-base font-bold text-heading">
            {title}
          </h3>
        )}
        {children}
      </div>
    </div>
  );
}
