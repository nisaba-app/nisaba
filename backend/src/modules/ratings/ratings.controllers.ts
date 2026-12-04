import { ratingsRepository } from "./ratings.repository";
import type { Request, Response } from "express";

async function getRating(req: Request, res: Response) {
  if (!req.session) return res.sendError({ code: "AUTHENTICATION_REQUIRED" });
  const userId = req.session.user.id;
  const bookId = Number(req.params.id);
  const data = await ratingsRepository.getRating(userId, bookId);
  if (data) res.sendSuccess({ data });
  else res.sendError({ code: "NOT_FOUND" });
}

async function insertRating(req: Request, res: Response) {
  if (!req.session) return res.sendError({ code: "AUTHENTICATION_REQUIRED" });
  const userId = req.session.user.id;
  const bookId = Number(req.params.id);
  // Treat a repeat POST as an update so one user cannot create duplicate ratings.
  const existing = await ratingsRepository.getRating(userId, bookId);
  if (existing) {
    const data = await ratingsRepository.update(existing.id, {
      rating: req.body.rating,
    });
    return res.sendSuccess({ data });
  }
  const data = await ratingsRepository.insert({
    userId,
    bookId,
    rating: req.body.rating,
  });
  res.sendSuccess({ data, status: 201 });
}

async function updateRating(req: Request, res: Response) {
  if (!req.session) return res.sendError({ code: "AUTHENTICATION_REQUIRED" });
  const ratingId = Number(req.params.ratingId);
  //const userId = req.session.user.id;
  //const bookId = Number(req.params.id);
  //const existing = await ratingsRepository.getRating(userId, bookId);
  //if (existing) {
  //  const data = await ratingsRepository.update(existing.id, {
  //    rating: req.body.rating,
  //  });
  //  res.sendSuccess({ data });
  //} else res.sendError({ code: "NOT_FOUND" });
  const data = await ratingsRepository.update(ratingId, {
    rating: req.body.rating,
  });
  if (data) res.sendSuccess({ data });
  else res.sendError({ code: "NOT_FOUND" });
}

async function deleteRating(req: Request, res: Response) {
  if (!req.session) return res.sendError({ code: "AUTHENTICATION_REQUIRED" });
  const ratingId = Number(req.params.ratingId);
  //const userId = req.session.user.id;
  //const bookId = Number(req.params.id);
  const data = await ratingsRepository.delete(ratingId);
  if (data) res.sendSuccess({ data });
  else res.sendError({ code: "NOT_FOUND" });
}

export default {
  getRating,
  insertRating,
  updateRating,
  deleteRating,
};
