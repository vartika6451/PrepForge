import { z } from "zod";
import {
  BOOKMARK_ITEM_TYPES,
  ITEM_ID_MAX_LENGTH,
  NOTE_MAX_LENGTH,
  checkBookmarkInput
} from "@/lib/bookmarks";
import { bookmarkCatalogue } from "@/lib/bookmark-catalogue";

/** Body for POST and DELETE /api/bookmarks. The item must exist in the catalogue for its type. */
export const bookmarkItemSchema = z
  .object({
    itemType: z.enum(BOOKMARK_ITEM_TYPES),
    itemId: z.string().min(1).max(ITEM_ID_MAX_LENGTH)
  })
  .superRefine((value, ctx) => {
    const result = checkBookmarkInput(bookmarkCatalogue, value.itemType, value.itemId);
    if (!result.ok) ctx.addIssue({ code: "custom", message: result.error, path: ["itemId"] });
  });

/** Body for PUT /api/notes. An empty body deletes the note. */
export const noteSchema = z
  .object({
    itemType: z.enum(BOOKMARK_ITEM_TYPES),
    itemId: z.string().min(1).max(ITEM_ID_MAX_LENGTH),
    body: z.string().max(NOTE_MAX_LENGTH)
  })
  .superRefine((value, ctx) => {
    const result = checkBookmarkInput(bookmarkCatalogue, value.itemType, value.itemId);
    if (!result.ok) ctx.addIssue({ code: "custom", message: result.error, path: ["itemId"] });
  });

/** Query for GET /api/bookmarks. */
export const bookmarkQuerySchema = z.object({
  view: z.enum(["legacy", "all", "keys"]).default("legacy"),
  types: z
    .string()
    .optional()
    .transform(value => (value ? value.split(",") : []))
    .pipe(z.array(z.enum(BOOKMARK_ITEM_TYPES)).max(BOOKMARK_ITEM_TYPES.length))
});
