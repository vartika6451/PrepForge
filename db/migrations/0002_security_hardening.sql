-- 0002: security hardening and data integrity
--
-- Safe to run on a database that already has data:
--   * every statement is idempotent (IF NOT EXISTS / DO blocks);
--   * CHECK constraints are added NOT VALID so existing rows are not rejected.
--     Run `ALTER TABLE ... VALIDATE CONSTRAINT ...` after cleaning legacy rows.

-- 1. Session revocation. Bumped on password change/reset; the session JWT carries
--    the version it was issued with and is rejected when they differ.
ALTER TABLE users ADD COLUMN IF NOT EXISTS token_version INTEGER NOT NULL DEFAULT 0;

-- 2. Reset tokens are now stored as SHA-256 digests. Any plaintext token issued
--    before this migration can no longer match, so clear them explicitly.
UPDATE users SET reset_token = NULL, reset_token_expires = NULL WHERE reset_token IS NOT NULL;

-- 3. Enumerated columns: enforce the values the API already validates.
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'tasks_category_check') THEN
    ALTER TABLE tasks ADD CONSTRAINT tasks_category_check
      CHECK (category IN ('dsa', 'development', 'core_cs', 'sql', 'system_design', 'custom')) NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'tasks_priority_check') THEN
    ALTER TABLE tasks ADD CONSTRAINT tasks_priority_check
      CHECK (priority IN ('low', 'medium', 'high', 'urgent')) NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'tasks_estimated_minutes_check') THEN
    ALTER TABLE tasks ADD CONSTRAINT tasks_estimated_minutes_check
      CHECK (estimated_minutes BETWEEN 5 AND 480) NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'task_completions_minutes_check') THEN
    ALTER TABLE task_completions ADD CONSTRAINT task_completions_minutes_check
      CHECK (actual_minutes BETWEEN 0 AND 1440) NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'uqp_status_check') THEN
    ALTER TABLE user_question_progress ADD CONSTRAINT uqp_status_check
      CHECK (status IN ('not_started', 'attempted', 'solved', 'learning', 'mastered', 'revising')) NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'uqp_confidence_check') THEN
    ALTER TABLE user_question_progress ADD CONSTRAINT uqp_confidence_check
      CHECK (confidence_level BETWEEN 1 AND 5) NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'questions_difficulty_check') THEN
    ALTER TABLE questions ADD CONSTRAINT questions_difficulty_check
      CHECK (difficulty IN ('Easy', 'Medium', 'Hard')) NOT VALID;
  END IF;
END $$;

-- 4. Row Level Security.
--
-- The application connects with a single server-side role and enforces
-- ownership in every query (WHERE user_id = <session user>). That role owns the
-- tables, so RLS does not apply to it. RLS here is defence in depth for any
-- OTHER role that can reach the database, most importantly Supabase's `anon`
-- and `authenticated` roles exposed through the auto-generated REST API.
--
-- User tables: RLS enabled in 0001 with no policies => deny-all for those roles.
-- That is intentional: browsers never talk to these tables directly.
--
-- `questions` is public catalogue content and was the one table left without
-- RLS, which on Supabase would let the anon key INSERT/UPDATE/DELETE rows.
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'questions' AND policyname = 'questions_public_read'
  ) THEN
    CREATE POLICY questions_public_read ON questions FOR SELECT USING (true);
  END IF;
END $$;

-- 5. Supporting indexes for lookups added in this release.
CREATE INDEX IF NOT EXISTS idx_users_reset_token ON users (reset_token) WHERE reset_token IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_tasks_user_related_question ON tasks (user_id, related_question_id)
  WHERE related_question_id IS NOT NULL;
