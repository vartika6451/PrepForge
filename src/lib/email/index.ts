import { readEmailConfig, selectMailerMode } from "@/lib/email/config";
import { createResendMailer } from "@/lib/email/resend";
import type { EmailMessage, Mailer } from "@/lib/email/types";

export type { EmailMessage, Mailer } from "@/lib/email/types";

/**
 * Sends a message. Never throws: delivery problems are logged without the
 * message body, so callers can keep returning a generic response.
 * `devNote` is printed only in development (it may contain a link).
 */
export async function sendEmail(message: EmailMessage, devNote?: string): Promise<void> {
  const mode = selectMailerMode(process.env);
  try {
    if (mode === "resend") {
      const config = readEmailConfig(process.env);
      if (!config) return;
      const mailer: Mailer = createResendMailer(config);
      await mailer.send(message);
    } else if (mode === "console") {
      console.info(`[dev] Email to ${message.to}: ${message.subject}${devNote ? `\n${devNote}` : ""}`);
    } else {
      console.warn("Email not sent: RESEND_API_KEY and EMAIL_FROM are not configured.");
    }
  } catch (error: unknown) {
    console.error("Email delivery failed:", error instanceof Error ? error.message : "unknown error");
  }
}
