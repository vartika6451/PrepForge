-- 0004: move notes stored on user_bookmarks.note (copied from the old bookmarks table by 0003)
-- into user_notes, which is the only place the API reads notes from. Idempotent: existing
-- notes are never overwritten, and re-running inserts nothing new. A legacy note is cleared
-- only when user_notes holds the same text; if a newer note already exists for the item, the
-- legacy text stays in user_bookmarks.note so nothing is lost.
INSERT INTO user_notes (user_id, item_type, item_id, body)
SELECT b.user_id, b.item_type, b.item_id, LEFT(b.note, 5000)
FROM user_bookmarks b
WHERE b.note IS NOT NULL AND char_length(btrim(b.note)) > 0
ON CONFLICT (user_id, item_type, item_id) DO NOTHING;

UPDATE user_bookmarks b SET note = NULL
WHERE b.note IS NOT NULL
  AND (
    char_length(btrim(b.note)) = 0
    OR EXISTS (
      SELECT 1 FROM user_notes n
      WHERE n.user_id = b.user_id AND n.item_type = b.item_type AND n.item_id = b.item_id
        AND n.body = LEFT(b.note, 5000)
    )
  );
