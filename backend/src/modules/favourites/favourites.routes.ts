import { Router } from "express";
import { FavouritesRepository } from "./favourites.repository";
import { validateParams } from "@/middleware/validate";
import { IdParamSchema } from "../common/zod-schemas";
import favouritesControllers from "./favourites.controllers";
import { validateSession } from "@/middleware/authorization";

const router = Router();

router.use(validateSession);
router.get("/", favouritesControllers.getFavouritesByUserId);
router.post(
  "/:id",
  validateParams(IdParamSchema),
  favouritesControllers.addFavourite,
);
router.delete(
  "/:id",
  validateParams(IdParamSchema),
  favouritesControllers.deleteFavourite,
);
export default router;
