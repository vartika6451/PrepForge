import crypto from "crypto";

/** SHA-256 hex digest used to store single-use tokens (password reset) at rest. */
export function hashResetToken(token: string): string {
  return crypto.createHash("sha256").update(token, "utf8").digest("hex");
}

/** Reset tokens are 32 random bytes encoded as 64 lowercase hex characters. */
export function isWellFormedResetToken(token: string): boolean {
  return /^[a-f0-9]{64}$/.test(token);
}
