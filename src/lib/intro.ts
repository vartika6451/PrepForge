/**
 * Pure helpers for the one-time intro page. No next imports, so they can run in
 * proxy.ts and in unit tests.
 */
export const INTRO_COOKIE_NAME = "prepforge_intro";
export const INTRO_PATH = "/welcome";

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
  userAgent: string | null | undefined;
  acceptHeader: string | null | undefined;
}

/** True only for a first-time, signed-out, human browser navigating to exactly "/". */
export function shouldRedirectToIntro(input: IntroRedirectInput): boolean {
  if (input.method.toUpperCase() !== "GET") return false;
  if (input.pathname !== "/") return false;
  if (input.hasIntroCookie || input.hasSession) return false;
  if (isBotUserAgent(input.userAgent)) return false;
  return (input.acceptHeader ?? "").toLowerCase().includes("text/html");
}
