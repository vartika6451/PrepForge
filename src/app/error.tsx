"use client";

import React from "react";
import { Button } from "@/components/ui/Button";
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
            <Button onClick={() => reset()}>Try again</Button>
            <Button href="/" variant="secondary">
              Go home
            </Button>
          </>
        }
      />
    </div>
  );
}
