/** Pages that require a signed-in user. Matches the path itself and anything below it. */
export const PROTECTED_PAGE_PREFIXES = [
  "/dashboard",
  "/calendar",
  "/planner",
  "/analytics",
  "/revisions",
  "/bookmarks",
  "/profile",
  "/settings",
  "/onboarding"
] as const;

/** Pages that only make sense for signed-out visitors. */
export const AUTH_PAGES = ["/login", "/signup"] as const;

function matchesPrefix(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

export function isProtectedPage(pathname: string): boolean {
  return PROTECTED_PAGE_PREFIXES.some(prefix => matchesPrefix(pathname, prefix));
}

export function isAuthPage(pathname: string): boolean {
  return AUTH_PAGES.some(prefix => matchesPrefix(pathname, prefix));
}

/** Signed-in app routes use a slim footer; public pages keep the full one. */
export function usesSlimFooter(pathname: string): boolean {
  return isProtectedPage(pathname);
}
