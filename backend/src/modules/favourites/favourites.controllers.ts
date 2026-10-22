import { FavouritesRepository } from "./favourites.repository";
import { type Response, type Request } from "express";

async function getFavouritesByUserId(req: Request, res: Response) {
  if (!req.params) return res.sendError({ code: "AUTHENTICATION_REQUIRED" });
  const userId = String(req.params.userId);
  const user = await FavouritesRepository.getFavouritesByUserId(userId);
  res.sendSuccess({ data: user });
}

async function addFavourite(req: Request, res: Response) {
  if (!req.session) return res.sendError({ code: "AUTHENTICATION_REQUIRED" });
  const bookId = Number(req.params.id);
  const userId = req.session.user.id;
  const newFavourite = await FavouritesRepository.addFavourite(userId, bookId);
  const countFavourite = await FavouritesRepository.countByBook(bookId);
  res.sendSuccess({
    data: newFavourite ?? { userId, bookId, countFavourite },
    status: 201,
  });
}

async function deleteFavourite(req: Request, res: Response) {
  if (!req.session) return res.sendError({ code: "AUTHENTICATION_REQUIRED" });
  const bookId = Number(req.params.id);
  const userId = req.session.user.id;
  const row = await FavouritesRepository.deleteFavourite(userId, bookId);
  const countFavourite = await FavouritesRepository.countByBook(bookId);
  res.sendSuccess({
    data: row ?? { userId, bookId, countFavourite },
    status: 200,
  });
}

export default {
  getFavouritesByUserId,
  addFavourite,
  deleteFavourite,
};
