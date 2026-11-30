import { NextResponse } from "next/server";

/**
 * Google sign-in is not implemented yet.
 *
 * The previous version redirected to /api/auth/callback or
 * /api/auth/google/callback, neither of which exists, and the direct Google
 * flow sent no `state`/PKCE parameter (login-CSRF risk). Until a callback that
 * verifies state, PKCE and the ID token is built, this endpoint reports that
 * the feature is unavailable instead of starting a broken flow.
 * See IMPROVEMENT_ROADMAP.md, "Authentication".
 */
export async function GET() {
  return NextResponse.json(
    {
      configured: false,
      message: "Google sign-in is not available yet. Please sign in with email and password."
    },
    { status: 503 }
  );
}
