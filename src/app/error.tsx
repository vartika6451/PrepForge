"use client";

import React from "react";
import Link from "next/link";
import { StateMessage } from "@/components/ui/StateMessage";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  // The error object is deliberately not rendered: messages and stacks can leak internals.
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 sm:px-6 lg:px-8">
      <StateMessage
        tone="error"
        className="max-w-md w-full"
        title="Something went wrong"
        description="An unexpected error occurred. You can try again or return to the home page."
        action={
          <>
            <button
              type="button"
              onClick={() => reset()}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold text-accent-text bg-accent hover:bg-accent-hover transition"
            >
              Try again
            </button>
            <Link
              href="/"
              className="px-4 py-2.5 rounded-xl text-sm font-semibold text-heading bg-surface-secondary hover:bg-border-subtle border border-border transition"
            >
              Go home
            </Link>
          </>
        }
      />
    </div>
  );
}
