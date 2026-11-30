import { z } from "zod";

/**
 * Single password policy used by register, reset and change-password.
 * bcrypt only uses the first 72 bytes, so longer inputs are rejected instead of
 * being silently truncated.
 */
export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .refine(value => new TextEncoder().encode(value).length <= 72, {
    message: "Password must be at most 72 bytes"
  })
  .refine(value => /[A-Z]/.test(value), {
    message: "Password must contain at least one uppercase letter"
  })
  .refine(value => /[0-9]/.test(value), {
    message: "Password must contain at least one number"
  });
