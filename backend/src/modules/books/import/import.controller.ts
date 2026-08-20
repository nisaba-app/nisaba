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
      return res.status(400).json({
        ok: false,
        error: "body.books must be a non-empty array of books",
      });
    }

    const result = await upsertBooks(chunk);

    res.json({
      ok: true,
      chunkIndex: chunkIndex ?? null,
      totalChunks: totalChunks ?? null,
      ...result,
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      error: error instanceof Error ? error.message : String(error),
    });
  }
}

export default {
  importPGBooks,
};