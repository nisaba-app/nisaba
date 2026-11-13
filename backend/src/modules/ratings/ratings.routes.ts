import { validateBody, validateParams } from "@/middleware/validate";
import express, { type Router } from "express";
import {
  ratingInsertSchema,
  ratingParamsSchema,
} from "./ratings.validation-schema";
import ratingsControllers from "./ratings.controllers";
import { isAuthorized, validateSession } from "@/middleware/authorization";

const router: Router = express.Router({ mergeParams: true });

router.use(validateSession);

// User gets own rating of this book
router.get("/", ratingsControllers.getRating);

// User gives a new rating to this book
router.post(
  "/",
  isAuthorized("rating", "create"),
  validateBody(ratingInsertSchema),
  ratingsControllers.insertRating,
);

// User updates own rating to this book
router.patch(
  "/:ratingId",
  validateParams(ratingParamsSchema),
  isAuthorized("rating", "update"),
  validateBody(ratingInsertSchema),
  ratingsControllers.updateRating,
);

// User removes own rating from this book
router.delete(
  "/:ratingId",
  validateParams(ratingParamsSchema),
  isAuthorized("rating", "delete"),
  ratingsControllers.deleteRating,
);

export default router;
