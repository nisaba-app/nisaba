// -----------------------------------------------------------------------------
// Book API controllers.
// All handlers delegate to the book repository for CRUD operations.
// importPGBooks is handled by the import sub-module.
// -----------------------------------------------------------------------------

import type { Request, Response } from "express";
import { booksRepository } from "./books.repository";

// TODO: Limit with pagination getAllBooks
async function getAllBooks(req: Request, res: Response) {
  const allBooks = await booksRepository.list();
  res.json({ data: allBooks ?? [] });
}

async function getBook(req: Request, res: Response) {
  const id = Number(req.params.id);
  const book = await booksRepository.getById(id);
  if (book) {
    res.json({ data: book });
  } else {
    res.status(404).json({ error: "Book not found" });
  }
}

async function createBook(req: Request, res: Response) {
  const body = req.body;
  const created = await booksRepository.insert({
    title: body.title,
    description: body.description,
    lang_code: body.lang_code,
    pg_id: body.pg_id,
    domain_id: body.domain_id,
    issued_date: body.issued_date,
    license_statement: body.license_statement,
    view_count: 0,
    download_count: 0,
    pg_download_count: body.pg_download_count ?? 0,
    md_cover_image_url: body.md_cover_image_url,
    sm_cover_image_url: body.sm_cover_image_url,
    lg_cover_image_url: body.lg_cover_image_url,
  });
  if (created) {
    res.status(201).json({ data: created });
  } else {
    res.status(500).json({ error: "Failed to create book" });
  }
}

async function deleteBook(req: Request, res: Response) {
  const id = Number(req.params.id);
  const deleted = await booksRepository.delete(id);
  if (deleted) {
    res.json({ data: deleted });
  } else {
    res.status(404).json({ error: "Book not found" });
  }
}

async function updateBook(req: Request, res: Response) {
  const id = Number(req.params.id);
  const body = req.body;
  const updated = await booksRepository.update(id, {
    title: body.title,
    description: body.description,
    lang_code: body.lang_code,
    issued_date: body.issued_date,
    license_statement: body.license_statement,
  });
  if (updated) {
    res.json({ data: updated });
  } else {
    res.status(404).json({ error: "Book not found" });
  }
}

export default {
  getAllBooks,
  getBook,
  createBook,
  deleteBook,
  updateBook,
};
