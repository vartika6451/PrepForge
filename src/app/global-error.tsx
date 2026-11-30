"use client";

import React from "react";

// Replaces the root layout when it fails, so it needs its own html/body and
// cannot rely on Tailwind theme classes or next/link. The error is not rendered.
export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#E3E0DA",
          color: "#272624",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <main
          role="alert"
          style={{
            maxWidth: 420,
            padding: 32,
            textAlign: "center",
            background: "#F3F1EC",
            border: "1px solid #CFCAC2",
            borderRadius: 16,
          }}
        >
          <h1 style={{ fontSize: 20, margin: "0 0 8px" }}>Something went wrong</h1>
          <p style={{ fontSize: 14, color: "#3F3B37", margin: "0 0 16px" }}>
            An unexpected error occurred. You can try again or return to the home page.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            style={{
              padding: "10px 16px",
              marginRight: 8,
              borderRadius: 12,
              border: 0,
              background: "#A34823",
              color: "#FFFFFF",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Try again
          </button>
          {/* A plain anchor forces a full reload, which is wanted after a root failure. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/" style={{ color: "#8F3D1C", fontWeight: 600 }}>
            Go home
          </a>
        </main>
      </body>
    </html>
  );
}
