// -----------------------------------------------------------------------------
// Book import controller.
// Handles the Gutenberg bulk import pipeline.
// -----------------------------------------------------------------------------

import type { Request, Response } from "express";
import { upsertBooks } from "./service/books-gutenberg-seed.service";
import type { Book } from "./dto/books.types";

async function importPGBooks(req: Request, res: Response) {
  try {
    const {
      chunkIndex,
      totalChunks,
      books: chunk,
    } = req.body as {
      chunkIndex?: number;
      totalChunks?: number;
      books: Book[];
    };

    if (!Array.isArray(chunk) || chunk.length === 0) {
      return res.sendError({
        code: "BAD_REQUEST",
        details: "No books provided for import.",
      });
    }

    const result = await upsertBooks(chunk);

    res.sendSuccess({
      data: {
        chunkIndex: chunkIndex ?? null,
        totalChunks: totalChunks ?? null,
        ...result,
      },
    });
  } catch (error) {
    res.sendError({
      code: "INTERNAL_ERROR",
      details: error instanceof Error ? error.message : String(error),
    });
  }
}

export default {
  importPGBooks,
};
