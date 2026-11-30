-- 0003: platform modules foundation
--
-- Adds the storage used by roadmaps, projects, interview revision, multi-type
-- bookmarks and notes, plus per-user timezones and a few integrity fixes.
--
-- Safe to run on a database that already has data:
--   * every statement is idempotent (IF NOT EXISTS / DO blocks);
--   * no table or column is dropped and no user data is deleted, except exact
--     duplicate open revision rows (section 4), which are collapsed to one;
--   * new CHECK constraints on existing tables are added NOT VALID.
--
-- Catalogue content (roadmaps, projects, milestones, interview questions) lives in
-- src/data/*.ts and is addressed by stable text ids, so no catalogue tables or
-- foreign keys are added here. Questions (q-*, iq-*, cs-*) are already in `questions`.

-- 1. Timezone. IANA name (e.g. 'Asia/Kolkata'), captured from the browser on
--    onboarding and settings. Server-side "today" is computed from it.
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS timezone VARCHAR(64) NOT NULL DEFAULT 'UTC';

-- 2. Task categories: widen the CHECK from 0002 to the platform module categories.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'tasks_category_check') THEN
    ALTER TABLE tasks DROP CONSTRAINT tasks_category_check;
  END IF;
  ALTER TABLE tasks ADD CONSTRAINT tasks_category_check
    CHECK (category IN (
      'dsa', 'development', 'core_cs', 'sql', 'system_design',
      'interview', 'project', 'mock_interview', 'learning', 'custom'
    )) NOT VALID;
END $$;

-- 3. B-11: notification de-duplication. System alerts carry a per-day key such as
--    'task_due:2026-03-10'. The unique index plus INSERT .. ON CONFLICT DO NOTHING
--    replaces the racy "SELECT then INSERT" check. Legacy rows keep a NULL key.
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS dedupe_key TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS uq_notifications_user_dedupe
  ON notifications (user_id, dedupe_key) WHERE dedupe_key IS NOT NULL;

-- 4. Revisions: at most one open (not completed) revision per user and question.
--    Collapse existing duplicates first (keep the earliest scheduled, then oldest),
--    then enforce it.
DELETE FROM revision_schedules rs
USING (
  SELECT id,
         ROW_NUMBER() OVER (
           PARTITION BY user_id, question_id
           ORDER BY scheduled_date ASC, created_at ASC, id ASC
         ) AS rn
  FROM revision_schedules
  WHERE is_completed = FALSE
) dup
WHERE rs.id = dup.id AND dup.rn > 1;

CREATE UNIQUE INDEX IF NOT EXISTS uq_revision_open_per_question
  ON revision_schedules (user_id, question_id) WHERE is_completed = FALSE;

-- 5. Interview and DSA revision tracking on the existing progress row.
--    status / confidence_level / attempts_count / personal_notes already exist.
ALTER TABLE user_question_progress ADD COLUMN IF NOT EXISTS revised_count INT NOT NULL DEFAULT 0;
ALTER TABLE user_question_progress ADD COLUMN IF NOT EXISTS last_revised_at TIMESTAMPTZ;

-- 6. Multi-type bookmarks. Replaces the question-only `bookmarks` table, which is
--    kept untouched (no further writes) so this migration is non-destructive.
CREATE TABLE IF NOT EXISTS user_bookmarks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    item_type VARCHAR(30) NOT NULL
      CHECK (item_type IN ('dsa_question', 'interview_question', 'resource', 'project', 'topic', 'roadmap_topic')),
    item_id VARCHAR(100) NOT NULL,
    note TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT unique_user_bookmark_item UNIQUE (user_id, item_type, item_id)
);
CREATE INDEX IF NOT EXISTS idx_user_bookmarks_user_type ON user_bookmarks (user_id, item_type, created_at DESC);

-- Preserve existing bookmarks. Questions with an iq- id are interview questions.
INSERT INTO user_bookmarks (user_id, item_type, item_id, note, created_at)
SELECT b.user_id,
       CASE WHEN b.question_id LIKE 'iq-%' THEN 'interview_question' ELSE 'dsa_question' END,
       b.question_id,
       b.note,
       COALESCE(b.created_at, NOW())
FROM bookmarks b
ON CONFLICT (user_id, item_type, item_id) DO NOTHING;

-- 7. Personal notes attached to any item type (same item_type vocabulary as bookmarks).
CREATE TABLE IF NOT EXISTS user_notes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    item_type VARCHAR(30) NOT NULL
      CHECK (item_type IN ('dsa_question', 'interview_question', 'resource', 'project', 'topic', 'roadmap_topic')),
    item_id VARCHAR(100) NOT NULL,
    body TEXT NOT NULL CHECK (char_length(body) <= 5000),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT unique_user_note_item UNIQUE (user_id, item_type, item_id)
);
CREATE INDEX IF NOT EXISTS idx_user_notes_user ON user_notes (user_id, updated_at DESC);

-- 8. Roadmap progress: one row per completed topic.
--    roadmap_id / topic_id are catalogue slugs from src/data/dev-roadmaps.ts.
CREATE TABLE IF NOT EXISTS user_roadmap_progress (
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    roadmap_id VARCHAR(100) NOT NULL,
    topic_id VARCHAR(100) NOT NULL,
    completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, roadmap_id, topic_id)
);

-- 9. Project progress: one row per (user, project). Absence of a row means "not started".
CREATE TABLE IF NOT EXISTS user_project_progress (
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    project_id VARCHAR(100) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'saved'
      CHECK (status IN ('saved', 'in_progress', 'completed')),
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    notes TEXT CHECK (notes IS NULL OR char_length(notes) <= 5000),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, project_id)
);
CREATE INDEX IF NOT EXISTS idx_user_project_progress_status ON user_project_progress (user_id, status);

-- 10. Project milestones: one row per completed milestone.
CREATE TABLE IF NOT EXISTS user_project_milestones (
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    project_id VARCHAR(100) NOT NULL,
    milestone_id VARCHAR(100) NOT NULL,
    completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, project_id, milestone_id)
);

-- 11. Row Level Security: deny-all for Supabase anon/authenticated roles (no
--     policies). The app's server role owns the tables and enforces ownership in
--     every query, as in 0001/0002.
ALTER TABLE user_bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_roadmap_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_project_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_project_milestones ENABLE ROW LEVEL SECURITY;
