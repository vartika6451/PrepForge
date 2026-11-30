import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

// DISABLE_HTTPS_UPGRADE=1 omits `upgrade-insecure-requests`. Only for plain-http localhost
// runs (the screenshots workflow), where the browser would upgrade requests to https and
// fail with net::ERR_SSL_PROTOCOL_ERROR. Never set it in a real deployment.

// Next.js injects inline bootstrap scripts, so 'unsafe-inline' is required for
// script-src unless nonces are wired through proxy.ts (see IMPROVEMENT_ROADMAP.md).
// 'unsafe-eval' is only needed by the dev server's React Refresh runtime.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  `connect-src 'self'${isDev ? " ws: wss:" : ""}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  ...(isDev || process.env.DISABLE_HTTPS_UPGRADE === "1" ? [] : ["upgrade-insecure-requests"])
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
  ...(isDev ? [] : [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" }])
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Authenticated JSON must never be cached by shared caches.
      { source: "/api/:path*", headers: [{ key: "Cache-Control", value: "no-store" }] }
    ];
  },
};

export default nextConfig;
