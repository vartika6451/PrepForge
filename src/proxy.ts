import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth/session-token";
import { isCrossOriginWrite } from "@/lib/security/origin";
import { isAuthPage, isProtectedPage } from "@/lib/auth/routes";
import { INTRO_COOKIE_NAME, INTRO_PATH, hasIntroDoneMarker, shouldRedirectToIntro } from "@/lib/intro";

/**
 * Runs before every matched request.
 *
 * 1. API writes: rejects cross-origin state-changing requests (CSRF defence in
 *    depth on top of SameSite=Lax cookies).
 * 2. Protected pages: redirects visitors without a valid session token to /login
 *    before any page code is sent. This checks the JWT signature and expiry only;
 *    API routes still re-validate the session against the database
 *    (token_version, deleted users) on every request.
 * 3. Auth pages: signed-in users visiting /login or /signup go to /dashboard.
 * 4. Intro: first-time, signed-out, non-bot browsers requesting exactly "/" are
 *    redirected (307) to /welcome once; a cookie records that they saw it. "/"
 *    stays the canonical, indexable page for everyone else.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/api/")) {
    const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
    if (isCrossOriginWrite(request.method, request.headers.get("origin"), host)) {
      return NextResponse.json({ error: "Cross-origin request rejected." }, { status: 403 });
    }
    return NextResponse.next();
  }

  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = token ? await verifySessionToken(token) : null;

  if (isProtectedPage(pathname) && !session) {
    const loginUrl = new URL("/login", request.url);
    const response = NextResponse.redirect(loginUrl);
    if (token) response.cookies.delete(SESSION_COOKIE_NAME); // expired or tampered
    return response;
  }

  if (isAuthPage(pathname) && session) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  const introDone = hasIntroDoneMarker(request.nextUrl.searchParams);
  const introCookieOptions = {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    secure: process.env.NODE_ENV === "production"
  };

  if (
    shouldRedirectToIntro({
      method: request.method,
      pathname,
      hasIntroCookie: request.cookies.has(INTRO_COOKIE_NAME),
      hasSession: !!session,
      introDone,
      userAgent: request.headers.get("user-agent"),
      acceptHeader: request.headers.get("accept")
    })
  ) {
    const response = NextResponse.redirect(new URL(INTRO_PATH, request.url), 307);
    response.cookies.set(INTRO_COOKIE_NAME, "1", introCookieOptions);
    // The redirect depends on a cookie, so shared caches must not store it.
    response.headers.set("Cache-Control", "private, no-store");
    response.headers.set("Vary", "Cookie");
    return response;
  }

  if (pathname === "/" && introDone && !request.cookies.has(INTRO_COOKIE_NAME)) {
    // Remember the choice when cookies work; the marker covers when they don't.
    const response = NextResponse.next();
    response.cookies.set(INTRO_COOKIE_NAME, "1", introCookieOptions);
    return response;
  }

  return NextResponse.next();
}

export const config = {
  // Skip static assets and image optimisation; everything else goes through proxy.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"]
};
