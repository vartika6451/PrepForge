# PrepForge Security Audit

Branch: `prepforge-overhaul` (merge of `imp-d` and `vartika`). Audit date: 2026-11-29.

## How this audit was done

- Static review of every file under `src/app/api/**`, `src/lib/**`, `src/context/**`, the auth pages, `next.config.ts`, `.gitignore` and the SQL schema.
- Findings are limited to what the code shows. Nothing here is speculative.
- **Verification limits.** The sandbox used for this audit had no access to the npm registry or a Postgres server. As a result:
  - Pure helpers (origin check, route matching, reset-token hashing, rate limiter, date helper) are covered by unit tests that pass: `npm run test:unit`, 18 tests, run in four timezones.
  - `tsc`, lint and `next build` were not run in the sandbox, but they now pass in CI (`.github/workflows/ci.yml`, run 46322989414), along with the unit tests and the dependency audit.
  - Route handlers, the proxy and the SQL migration have **not been executed** against a database. An end-to-end run against a real Postgres is still required.

Legend: **Fixed** = code changed in this branch. **Open** = documented, not yet fixed.

## Summary

| ID | Severity | Issue | Status |
|---|---|---|---|
| S-01 | Critical | Hardcoded JWT signing secret fallback | Fixed |
| S-02 | High | Password reset link returned in API response outside production | Fixed |
| S-03 | High | No rate limiting on login / register / password reset | Fixed (per instance) |
| S-04 | Medium | Reset tokens stored in plaintext | Fixed |
| S-05 | Medium | User enumeration via forgot-password and login responses | Fixed |
| S-06 | Medium | Sessions not revoked after password change or reset | Fixed |
| S-07 | Medium | Protected pages gated only on the client | Fixed |
| S-08 | Medium | No security headers | Fixed |
| S-09 | Medium | DB TLS certificate verification disabled in production | Fixed |
| S-10 | Medium | Account deletion without re-authentication | Fixed |
| S-11 | Medium | Unvalidated input on task update, profile update, question progress | Fixed |
| S-12 | Medium | Google OAuth flow without `state`, redirecting to non-existent callbacks | Fixed (disabled) |
| S-13 | Medium | `questions` table without RLS (writable through Supabase REST if hosted there) | Fixed (migration) |
| S-14 | Low | DB error log includes bound parameters (hashes, tokens, PII) | Fixed |
| S-15 | Low | JWT verification does not pin algorithm / issuer / audience | Fixed |
| S-16 | Low | Registration not atomic; marks unverified emails as verified | Fixed |
| S-17 | Low | Cross-origin writes rely only on SameSite=Lax | Fixed |
| S-18 | Low | Follow-up writes in `tasks/[id]` not scoped by `user_id` | Fixed |
| S-19 | Low | Stats inflation by re-posting "completed"/"solved" | Fixed |
| S-20 | Low | `sql-test` crashes on non-string input | Fixed |
| S-21 | Medium | No email delivery: password reset and email verification cannot complete in production | Partly fixed (reset email done, verification open) |
| S-22 | Low | CSP allows `'unsafe-inline'` scripts | Open |
| S-23 | Low | Rate limiter is in-memory, per server instance | Open |
| S-24 | Low | Profile data export (GET) needs no re-authentication | Open |
| S-25 | Medium | Dependency audit fails in CI (1 critical, 13 high) | Fixed |

## Findings

### S-01 Hardcoded JWT signing secret fallback (Critical): Fixed
- **Location:** `src/lib/auth/index.ts:6-8` (before this change).
- **Problem:** `process.env.AUTH_SECRET || "prepforge-default-fallback-secret-key-32chars!"`.
- **Why it matters:** if `AUTH_SECRET` is unset, sessions are signed with a key that is public in the repository. Anyone could mint a cookie for any user id.
- **Fix:** `src/lib/auth/session-token.ts` `getJwtSecret()` throws when `AUTH_SECRET` is missing or shorter than 32 characters. There is no fallback. The secret is documented in `.env.example`.
- **Tested:** code inspection and syntax check. A runtime test needs `jose` installed.

### S-02 Password reset link returned to the caller (High): Fixed
- **Location:** `src/app/api/auth/forgot-password/route.ts:45-48`, rendered by `src/app/forgot-password/page.tsx`.
- **Problem:** whenever `NODE_ENV !== "production"`, the JSON response contained `resetUrl` for any submitted email.
- **Why it matters:** on any preview or staging deployment, anyone could take over any account by entering its email.
- **Fix:** the response is now the same generic message for every request. In `development` only, the link is printed to the server console. The UI block that displayed it was removed.
- **Tested:** code inspection. `grep resetUrl src/app` shows the value is no longer returned.

### S-03 No rate limiting on sensitive endpoints (High): Fixed, per instance
- **Location:**
  - `api/auth/login`
  - `api/auth/register`
  - `api/auth/forgot-password`
  - `api/auth/reset-password`
  - `api/profile/change-password`
  - `api/profile/account`
- **Problem:** unlimited password guessing, account creation and reset requests.
- **Fix:** `src/lib/security/rate-limit-core.ts` is a fixed-window limiter. `enforceRateLimit` in `rate-limit.ts` applies it per IP and, where an account is known, per email or user id. Limits:

| Endpoint | Limit |
|---|---|
| login | 20 per 15 min per IP, 8 per 15 min per email |
| register | 5 per hour per IP |
| forgot-password | 5 per 15 min per IP, 3 per hour per email |
| reset-password | 10 per 15 min per IP |
| change-password, delete account | 5 per 15 min per user |

- **Tested:** `tests/unit/security.test.ts` covers the limit, isolation and window reset.
- **Limitation:** see S-23.

### S-04 Reset tokens stored in plaintext (Medium): Fixed
- **Location:** `forgot-password/route.ts:35-40` and `reset-password/route.ts:36-40`.
- **Fix:** only `sha256(token)` is stored (`src/lib/security/tokens.ts`). Reset looks up the digest, then in **one** `UPDATE ... RETURNING` it consumes the token, sets the new password and bumps `token_version`. That also removes the earlier check-then-update race.
- **Migration:** `0002` clears existing plaintext tokens.
- **Tested:** unit tests for hashing and token format. The SQL was not executed.

### S-05 User enumeration (Medium): Fixed
- **Problem:**
  - Forgot-password answered with different text and fields for known and unknown emails.
  - Login answered with a distinct message for OAuth-only accounts.
  - Login skipped bcrypt for unknown emails, which is a timing difference.
- **Fix:**
  - Forgot-password returns one identical response.
  - Login returns one message for every failure and always runs a bcrypt compare. For unknown accounts it compares against a per-instance dummy hash (`getDummyPasswordHash`).
- **Not changed:** registration still returns 409 for an existing email. Hiding that requires email verification (S-21).

### S-06 Sessions survive password change or reset (Medium): Fixed
- **Fix:**
  - New `users.token_version` column (migration `0002`). The JWT carries `ver`, and `getCurrentUser()` rejects tokens whose version differs.
  - Password reset and change bump the version. Change-password re-issues a cookie for the current browser.
  - `/api/auth/me` clears a rejected cookie.
- **Note:** logout still only deletes the cookie on this browser. It does not sign out other devices, which is intended.

### S-07 Protected pages gated only on the client (Medium): Fixed
- **Location:** no `middleware.ts` / `proxy.ts` existed. Pages called `router.push("/login")` after rendering.
- **Fix:** `src/proxy.ts`, the Next.js 16 file convention:
  - Visitors without a valid session JWT are redirected away from `/dashboard`, `/calendar`, `/planner`, `/analytics`, `/revisions`, `/settings` and `/onboarding`, and from anything below them.
  - Signed-in users are sent from `/login` and `/signup` to `/dashboard`.
  - The proxy checks the JWT signature and expiry. API routes still check the database on every request.
- **Tested:** route matching is unit-tested (including `/dashboards` not matching). The proxy itself was not run.

### S-08 Missing security headers (Medium): Fixed
- **Fix:** `next.config.ts` sets the following on all routes, plus `Cache-Control: no-store` on `/api/*`, and `poweredByHeader: false`:
  - CSP
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY`
  - `Referrer-Policy`
  - `Permissions-Policy`
  - HSTS in production
- **Local testing:** production CSP includes `upgrade-insecure-requests`. Serving over plain `http://localhost` makes the browser upgrade requests to https, which fails with `net::ERR_SSL_PROTOCOL_ERROR`. Setting `DISABLE_HTTPS_UPGRADE=1` at build time omits that directive. Only `.github/workflows/screenshots.yml` sets it; never set it in a real deployment.
- **Open:** see S-22.

### S-09 TLS verification disabled for the database (Medium): Fixed
- **Location:** `src/lib/db/index.ts:19-22`.
- **Problem:**
  - Production used `{ rejectUnauthorized: false }`.
  - The "is local" test was a substring match on the whole URL, so a password containing "localhost" disabled TLS.
- **Fix:** verification is always on in production. The hostname is parsed. A private CA can be supplied with `DATABASE_CA_CERT`.

### S-10 Account deletion without re-authentication (Medium): Fixed
- **Fix:** `DELETE /api/profile/account` requires the current password (rate-limited). The settings page has a labelled password field and shows errors inline.

### S-11 Missing input validation (Medium): Fixed
- **`tasks/[id]` PATCH:**
  - Strict zod schema (`src/lib/validation/tasks.ts`).
  - The id must be a UUID.
  - `actualMinutes` is bounded to 0-1440. It previously accepted any value and was added to `daily_activity`.
- **`profile` PUT:** length-limited zod schema for every field.
- **`questions/[id]/progress`:**
  - `status` is an enum.
  - Notes and code are length-limited.
  - `confidenceLevel` is 1-5 and `revisionDays` is 1-90.
  - Notes-only saves no longer overwrite `confidence_level`, and a second open revision for the same question is not inserted. The schema and auth checks are unchanged.
- **`tasks` GET:** rejects malformed dates with 400 instead of a database error.
- **Create-task schema:** `dueDate` must be a real date, and the description is limited.

### S-12 Incomplete Google OAuth (Medium): Fixed by disabling
- **Problem:** the route redirected to `/api/auth/callback` or `/api/auth/google/callback`, which don't exist. The direct Google flow sent no `state` or PKCE parameter.
- **Fix:** the route always returns 503 "not available yet". The existing UI already shows that message. A correct implementation is listed in `IMPROVEMENT_ROADMAP.md`.

### S-13 `questions` table without RLS (Medium): Fixed in migration
- **Context:** the app connects with one server role, which owns the tables, and filters by `user_id` in every query. RLS does not apply to that role.
- **Why it matters:** if the database is hosted on Supabase, the `anon` and `authenticated` roles reach tables through the REST API. User tables already had RLS on with no policies, which means deny-all. That is correct, because browsers never query them directly. `questions` had no RLS, so the anon key could write to it.
- **Fix:** migration `0002` enables RLS on `questions` with a read-only policy.
- **Tested:** not executed. Verify on a Supabase project with the anon key.

### S-14 Sensitive data in DB error logs (Low): Fixed
`query()` now logs the error code, message, a truncated statement and the parameter count. It never logs parameter values.

### S-15 JWT verification not pinned (Low): Fixed
- Algorithm is pinned to `HS256`. Issuer is `prepforge` and audience is `prepforge-web`.
- The token now carries only `sub` and `ver`. Name and email are always read from the database.
- **Migration note:** cookies issued before this change lack `iss` and `aud`, so users sign in again once.

### S-16 Registration not atomic; unverified emails marked verified (Low): Fixed
- The four inserts run in one transaction (`withTransaction`). `ON CONFLICT (email) DO NOTHING` replaces the check-then-insert race.
- `email_verified` is stored as `FALSE` because nothing verifies it. No code reads the column today.

### S-17 Cross-origin writes (Low): Fixed
`proxy.ts` rejects `POST`, `PUT`, `PATCH` and `DELETE` to `/api/*` when the `Origin` header names another host. It sits on top of `SameSite=Lax` cookies. Unit-tested, including look-alike hosts and `Origin: null`.

### S-18 Unscoped follow-up writes (Low): Fixed
- Every statement in `tasks/[id]` now includes `AND user_id = $n`.
- The ownership check takes a row lock (`FOR UPDATE`) inside a transaction.
- `DELETE` returns 404 when nothing was deleted.

### S-19 Statistics inflation (Low): Fixed
- Re-sending `isCompleted: true` for a completed task no longer increments `daily_activity`.
- Un-completing a task subtracts the minutes actually recorded.
- Re-posting `solved` for a solved question no longer increments `dsa_solved`.

### S-20 `sql-test` input handling (Low): Fixed
Non-string input returns 400 instead of throwing. Input is capped at 10,000 characters. Note that the route never executes SQL: it is a pattern-matching mock (see `BUGS_AND_FIXES.md` B-09).

### S-21 No email delivery (Medium): Partly fixed
- **Fixed:** `src/lib/email` has a `Mailer` interface and a Resend implementation that calls the Resend HTTP API with the built-in `fetch` (no new dependency). It is active only when both `RESEND_API_KEY` and `EMAIL_FROM` are set. `POST /api/auth/forgot-password` now sends the reset email through it, scheduled with `after()` from `next/server` so the response time does not reveal whether the account exists and the send is not cut off on serverless hosts. Email HTML escapes the user name and the link.
- **Without configuration:** development prints the reset link to the server console. Production logs a warning without the link, sends nothing, and still returns the same generic response. Delivery errors are logged by status only and never change the response, so the endpoint cannot reveal whether an account exists.
- **Still open:** email verification (`users.email_verified` exists but nothing sets it) and hiding "email already registered" on signup, which depends on verification. Not run against a real Resend account in the build sandbox.

### S-22 CSP allows inline scripts (Low): Open
Next.js injects inline bootstrap scripts. Removing `'unsafe-inline'` needs per-request nonces generated in `proxy.ts`. That makes every page dynamic, which is a performance trade-off to decide deliberately.

### S-23 Rate limiter is per instance (Low): Open
- **Problem:** counters live in memory. On Vercel each serverless instance counts separately.
- **Next step:** back `rate-limit-core.ts` with Redis or Upstash.
- The IP comes from `x-forwarded-for`, which Vercel overwrites. On other hosts, make sure the reverse proxy sets it.

### S-24 Data export without re-authentication (Low): Open
`GET /api/profile/export` returns all of the user's data to any valid session. A cross-site request can't read the response, so the remaining risk is a stolen session.

### S-25 Dependency audit (Medium): Fixed
- **Finding:** CI run 46322668226 failed `npm audit --omit=dev --audit-level=high` with 19 vulnerabilities (1 critical, 13 high):
  - Critical: `next 16.0.0 - 16.4.4` (unauthenticated RCE in Image Optimization with SVG, GHSA-2464-fhr4-w9xw; `use cache` RCE, GHSA-673q-mjm6-r5xr; cache disclosure advisories).
  - High: `hono`, `@hono/node-server`, `lodash` and `valibot`, all pulled in by `prisma ^8.0.0-rc.22`.
  - High: `undici 7.0.0 - 7.30.0`, plus moderate `glob`, `minimatch` and `fast-xml-parser`, from stale pins in `package-lock.json`.
- **Actions:**
  - Upgraded `next` and `eslint-config-next` to 16.4.6.
  - Removed `prisma` and `@prisma/client` (unused at runtime, see B-10).
  - Regenerated `package-lock.json` in CI and committed it (see B-13).
- **Result:** CI run 46322989414 reports `found 0 vulnerabilities` for `npm audit --omit=dev --audit-level=high` after the `next` 16.4.6 upgrade (critical RCE advisories), the Prisma removal and the lockfile regeneration.

## Checked and found correct

- **SQL injection:** every query uses `$n` placeholders. String concatenation only appends fixed SQL fragments.
- **XSS:** no `dangerouslySetInnerHTML` in application code. All `target="_blank"` links have `rel="noopener noreferrer"`.
- **Open redirects:** none. All redirects go to fixed paths or come from env vars. No `?next=` parameter was added.
- **Secrets in the client:** `src/lib/db` and `src/lib/auth` are imported only by route handlers. There is no service-role key anywhere. `.env*` is git-ignored except `.env.example`.
- **Session cookie:** `httpOnly`, `secure` in production, `SameSite=Lax`, `path=/`.
- **Password hashing:** bcrypt, cost raised from 10 to 12. Passwords over 72 bytes are rejected instead of truncated.
- **Error responses:** routes return generic messages and don't expose `err.message` or stack traces.
- **Ownership:** every user-data route derives the user id from the verified session, never from the request body.
