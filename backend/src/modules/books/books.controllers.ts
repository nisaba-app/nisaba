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
  const queryBooks = await searchBooks(
    query,
    { page: Number(page), pageSize: Number(pageSize) },
    { by: String(by), dir: String(dir) },
  );
  res.sendSuccess({ data: queryBooks ?? [], status: 200 });
}

async function getBook(req: Request, res: Response) {
  const id = Number(req.params.id);
  const book = await booksRepository.getById(id);
  if (book) {
    res.sendSuccess({ data: book, status: 200 });
  } else {
    res.sendError({
      code: "NOT_FOUND",
      details: "Book not found",
    });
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
      res.sendSuccess({ data: created, status: 201 });
    } else {
      res.sendError({
        code: "INTERNAL_ERROR",
        details: "Failed to create book",
      });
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
    res.sendSuccess({ data: created, status: 201 });
  } else {
    res.sendError({
      code: "INTERNAL_ERROR",
      details: "Failed to create book",
    });
  }
}

async function deleteBook(req: Request, res: Response) {
  const id = Number(req.params.id);
  const deleted = await booksRepository.delete(id);
  if (deleted) {
    res.sendSuccess({ data: deleted, status: 200 });
  } else {
    res.sendError({
      code: "NOT_FOUND",
      details: "Book not found",
    });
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
    res.sendSuccess({ data: updated, status: 200 });
  } else {
    res.sendError({
      code: "NOT_FOUND",
      details: "Book not found",
    });
  }
}

export default {
  getAllBooks,
  getBook,
  createBook,
  deleteBook,
  updateBook,
};
