import { RATING_MAX, RATING_MIN } from "@ft/shared";
import z from "zod";

const ratingSchema = z.strictObject({
  id: z.coerce.number(),
  userId: z.string(),
  bookId: z.coerce.number(),
  rating: z.coerce.number().min(RATING_MIN).max(RATING_MAX),
});

export const ratingParamsSchema = z.strictObject({
  id: z.coerce.number(),
  ratingId: z.coerce.number(),
});

export const ratingInsertSchema = ratingSchema.pick({
  rating: true,
});

export type RatingInsertSchema = z.infer<typeof ratingInsertSchema>;
