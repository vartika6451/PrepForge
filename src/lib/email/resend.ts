import type { EmailConfig, EmailMessage, Mailer } from "@/lib/email/types";

/** Resend HTTP API client using the built-in fetch. */
export function createResendMailer(config: EmailConfig): Mailer {
  return {
    async send(message: EmailMessage): Promise<void> {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${config.apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          from: config.from,
          to: [message.to],
          subject: message.subject,
          text: message.text,
          html: message.html
        }),
        signal: AbortSignal.timeout(5000)
      });
      if (!res.ok) {
        // Status only: response bodies and the message are not logged.
        throw new Error(`Resend request failed with status ${res.status}`);
      }
    }
  };
}
