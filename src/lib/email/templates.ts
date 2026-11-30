const HTML_ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
};

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => HTML_ESCAPES[ch] ?? ch);
}

export function buildPasswordResetEmail(input: { name?: string | null; resetUrl: string }) {
  const name = input.name?.trim() || "there";
  const subject = "Reset your PrepForge password";
  const text = [
    `Hi ${name},`,
    "",
    "We received a request to reset your PrepForge password. Use the link below within one hour:",
    input.resetUrl,
    "",
    "If you did not request this, you can ignore this email."
  ].join("\n");
  const safeUrl = escapeHtml(input.resetUrl);
  const html =
    `<p>Hi ${escapeHtml(name)},</p>` +
    "<p>We received a request to reset your PrepForge password. Use the link below within one hour:</p>" +
    `<p><a href="${safeUrl}">Reset password</a></p>` +
    `<p>If the button does not work, copy this address into your browser: ${safeUrl}</p>` +
    "<p>If you did not request this, you can ignore this email.</p>";
  return { subject, text, html };
}
