// -----------------------------------------------------------------------------
// Book cover controller
//
// Ensures the cover is cached, then redirects to the static file so NGINX
// serves the image bytes. The API URL stays stable and cacheable in the DB.
// -----------------------------------------------------------------------------

import type { Request, Response } from "express";
import { booksRepository } from "../books.repository";
import { buildCoverStaticPath } from "./cover-path";
import { ensureCachedCover } from "./cover.service";

const COVER_REDIRECT_HEADERS = {
  "Cache-Control": "public, max-age=300",
};

async function getBookCover(req: Request, res: Response) {
  const book = await booksRepository.getById(Number(req.params.id));
  if (!book) return res.sendError({ code: "BOOK_NOT_FOUND" });

  const coverPath = await ensureCachedCover(book);
  if (!coverPath) {
    return res.sendError({
      code: "NOT_FOUND",
      details: "This book has no available cover",
    });
  }

  res.set(COVER_REDIRECT_HEADERS);
  return res.redirect(302, buildCoverStaticPath(book.id));
}

export default { getBookCover };
