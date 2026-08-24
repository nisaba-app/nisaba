// -----------------------------------------------------------------------------
// Book API controllers.
// All handlers delegate to the book repository for CRUD operations.
// importPGBooks is handled by the import sub-module.
// -----------------------------------------------------------------------------

import type { Request, Response } from "express";
import { booksRepository } from "./books.repository";
import { searchBooks } from "@/database/queries/book.queries";

// TODO: Limit with pagination getAllBooks
async function getAllBooks(req: Request, res: Response) {
  const { page, pageSize, by, dir, ...query } = req.query;
  console.log("query", query);
  const queryBooks = await searchBooks(
    query,
    { page: Number(page), pageSize: Number(pageSize) },
    { by: String(by), dir: String(dir) },
  );
  //const allBooks = await booksRepository.list();
  res.json({ data: queryBooks ?? [] });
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

  const hasNested =
    Array.isArray(body.agents) ||
    Array.isArray(body.genres) ||
    Array.isArray(body.topics) ||
    Array.isArray(body.formats);

  if (hasNested) {
    const created = await booksRepository.createBookWithNested({
      title: body.title,
      description: body.description,
      langCode: body.langCode,
      pgId: body.pgId,
      domainId: body.domainId,
      issuedDate: body.issuedDate,
      licenseStatement: body.licenseStatement,
      viewCount: 0,
      downloadCount: 0,
      pgDownloadCount: body.pgDownloadCount ?? 0,
      mdCoverImageUrl: body.mdCoverImageUrl,
      smCoverImageUrl: body.smCoverImageUrl,
      lgCoverImageUrl: body.lgCoverImageUrl,
      agents: body.agents,
      genres: body.genres,
      topics: body.topics,
      formats: body.formats,
    });
    if (created) {
      res.status(201).json({ data: created });
    } else {
      res.status(500).json({ error: "Failed to create book" });
    }
    return;
  }

  const created = await booksRepository.insert({
    title: body.title,
    description: body.description,
    langCode: body.langCode,
    pgId: body.pgId,
    domainId: body.domainId,
    issuedDate: body.issuedDate,
    licenseStatement: body.licenseStatement,
    viewCount: 0,
    downloadCount: 0,
    pgDownloadCount: body.pgDownloadCount ?? 0,
    mdCoverImageUrl: body.mdCoverImageUrl,
    smCoverImageUrl: body.smCoverImageUrl,
    lgCoverImageUrl: body.lgCoverImageUrl,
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
    langCode: body.langCode,
    issuedDate: body.issuedDate,
    licenseStatement: body.licenseStatement,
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
