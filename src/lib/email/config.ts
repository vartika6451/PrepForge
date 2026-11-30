export type MailerMode = "resend" | "console" | "disabled";

interface MailEnv {
  RESEND_API_KEY?: string;
  EMAIL_FROM?: string;
  NODE_ENV?: string;
}

/** Returns the provider config only when both variables are non-empty. */
export function readEmailConfig(env: MailEnv): { apiKey: string; from: string } | null {
  const apiKey = env.RESEND_API_KEY?.trim();
  const from = env.EMAIL_FROM?.trim();
  if (!apiKey || !from) return null;
  return { apiKey, from };
}

/**
 * resend: both variables set.
 * console: no provider and development (links are printed locally).
 * disabled: no provider elsewhere (a warning is logged, nothing is sent).
 */
export function selectMailerMode(env: MailEnv): MailerMode {
  if (readEmailConfig(env)) return "resend";
  return env.NODE_ENV === "development" ? "console" : "disabled";
}
