/**
 * Pure helpers for the one-time intro page. No next imports, so they can run in
 * proxy.ts and in unit tests.
 */
export const INTRO_COOKIE_NAME = "prepforge_intro";
export const INTRO_PATH = "/welcome";
/** Explicit marker (`/?intro=done`) so the intro never loops when cookies are blocked. */
export const INTRO_DONE_PARAM = "intro";
export const INTRO_DONE_VALUE = "done";
export const INTRO_DONE_HREF = `/?${INTRO_DONE_PARAM}=${INTRO_DONE_VALUE}`;

/** True when the query string carries the intro-done marker. */
export function hasIntroDoneMarker(searchParams: { get(name: string): string | null }): boolean {
  return searchParams.get(INTRO_DONE_PARAM) === INTRO_DONE_VALUE;
}

const BOT_PATTERN = /bot|crawl|spider|slurp|facebookexternalhit|preview|lighthouse|headless/i;

/** Crawlers and link-preview fetchers must always receive the real home page. */
export function isBotUserAgent(userAgent: string | null | undefined): boolean {
  if (!userAgent || !userAgent.trim()) return true;
  return BOT_PATTERN.test(userAgent);
}

export interface IntroRedirectInput {
  method: string;
  pathname: string;
  hasIntroCookie: boolean;
  hasSession: boolean;
  /** True when the request carries the `?intro=done` marker. */
  introDone?: boolean;
  userAgent: string | null | undefined;
  acceptHeader: string | null | undefined;
}

/** True only for a first-time, signed-out, human browser navigating to exactly "/". */
export function shouldRedirectToIntro(input: IntroRedirectInput): boolean {
  if (input.method.toUpperCase() !== "GET") return false;
  if (input.pathname !== "/") return false;
  if (input.hasIntroCookie || input.hasSession || input.introDone) return false;
  if (isBotUserAgent(input.userAgent)) return false;
  return (input.acceptHeader ?? "").toLowerCase().includes("text/html");
}
