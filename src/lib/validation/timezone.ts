import { z } from "zod";
import { isValidTimeZone } from "@/lib/time";

/** IANA timezone name such as "Asia/Kolkata". */
export const timeZoneSchema = z.string().refine(isValidTimeZone, "Invalid timezone");
