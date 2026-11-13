import { RATING_MAX, RATING_MIN } from "@ft/shared";
import * as z from "zod";

const ratingSchema = z.object({
  rating: z.coerce.number().min(RATING_MIN).max(RATING_MAX),
});

export const createRatingSchema = ratingSchema;
export const editRatingSchema = ratingSchema;

export type CreateRating = z.infer<typeof createRatingSchema>;
export type EditRating = z.infer<typeof editRatingSchema>;
