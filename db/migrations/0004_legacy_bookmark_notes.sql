-- 0004: move notes stored on user_bookmarks.note (copied from the old bookmarks table by 0003)
-- into user_notes, which is the only place the API reads notes from. Idempotent: existing
-- notes are never overwritten, and re-running inserts nothing new.
INSERT INTO user_notes (user_id, item_type, item_id, body)
SELECT b.user_id, b.item_type, b.item_id, LEFT(b.note, 5000)
FROM user_bookmarks b
WHERE b.note IS NOT NULL AND char_length(btrim(b.note)) > 0
ON CONFLICT (user_id, item_type, item_id) DO NOTHING;

UPDATE user_bookmarks SET note = NULL WHERE note IS NOT NULL;
