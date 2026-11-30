export interface NavItem {
  label: string;
  href: string;
}

export const PRIMARY_NAV_SIGNED_IN: readonly NavItem[] = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "DSA Patterns", href: "/dsa-patterns" },
  { label: "Roadmaps", href: "/roadmaps" },
  { label: "Interview Prep", href: "/interview-questions" },
  { label: "Project Lab", href: "/projects" },
  { label: "Calendar", href: "/calendar" },
  { label: "Bookmarks", href: "/bookmarks" },
  { label: "Profile", href: "/profile" }
];

export const PRIMARY_NAV_SIGNED_OUT: readonly NavItem[] = [
  { label: "DSA Patterns", href: "/dsa-patterns" },
  { label: "Roadmaps", href: "/roadmaps" },
  { label: "Interview Prep", href: "/interview-questions" },
  { label: "Project Lab", href: "/projects" }
];

export const SECONDARY_NAV_SIGNED_IN: readonly NavItem[] = [
  { label: "Planner", href: "/planner" },
  { label: "Analytics", href: "/analytics" },
  { label: "Revisions", href: "/revisions" },
  { label: "Core CS & SQL", href: "/core-cs" },
  { label: "Developer Hub", href: "/developer" }
];

export const SECONDARY_NAV_SIGNED_OUT: readonly NavItem[] = [
  { label: "Core CS & SQL", href: "/core-cs" },
  { label: "Developer Hub", href: "/developer" }
];

function matchesSegment(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Exact match for "/", segment-aware prefix match otherwise ("/profile" does not match "/profiles"). */
export function isNavActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  if (matchesSegment(pathname, href)) return true;
  // The Profile entry is backed by the settings page.
  return href === "/profile" && matchesSegment(pathname, "/settings");
}
