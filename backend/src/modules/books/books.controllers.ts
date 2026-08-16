// -----------------------------------------------------------------------------
// Book API controllers.
// importPGBooks handles the Gutenberg bulk import (seeder only).
// Other handlers are stubs to be expanded.
// -----------------------------------------------------------------------------

import type { Request, Response } from "express";
import { db } from "../../database/db";
import { books } from "../../database/schema";
import { upsertBooks } from "./books-gutenberg-seed.service";
import type { Book } from "./books.types";

async function getAllBooks(req: Request, res: Response) {
  const allBooks = await db.select().from(books);
  res.json({ data: allBooks ?? [] });
}

async function getBook(req: Request, res: Response) {
  const id = req.params.id;
  res.send("hello from getBooks id: " + id);
}

async function createBook(req: Request, res: Response) {
  res.send("hello from createBook");
}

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

async function deleteBook(req: Request, res: Response) {
  const id = req.params.id;
  res.send("hello from deleteBooks id: " + id);
}

async function updateBook(req: Request, res: Response) {
  const id = req.params.id;
  res.send("hello from updateBooks id: " + id);
}

export default {
  getAllBooks,
  getBook,
  createBook,
  deleteBook,
  updateBook,
  importPGBooks,
};
