// -----------------------------------------------------------------------------
// Book API controllers.
// All handlers delegate to the book repository for CRUD operations.
// -----------------------------------------------------------------------------

import type { Request, Response } from "express";
import { db } from "@/database/db";
import { ilike, asc, eq } from "drizzle-orm";
import {
  genres,
  topics,
  domains,
  booksGenres,
  booksTopics,
} from "@ft/shared/schema";
import { booksRepository } from "./books.repository";
import { booksService } from "./books.service";
import { searchBooks } from "@/database/queries/book.queries";
import { FavouritesRepository } from "../favourites/favourites.repository";
import { getValidatedQuery } from "@/middleware/validate";
import {
  BookQueryParamsSchema,
  FilterQueryParamsSchema,
} from "./books.validation-schema";

async function getAllBooks(req: Request, res: Response) {
  const { page, pageSize, by, dir, ...filters } =
    getValidatedQuery<BookQueryParamsSchema>(res);
  const { data, meta } = await searchBooks({
    filters,
    pagination: { page, pageSize },
    sort: { by, dir },
  });
  res.sendSuccess({ data, meta });
}

async function getBook(req: Request, res: Response) {
  const id = Number(req.params.id);
  const { data } = await searchBooks({
    filters: { id },
    pagination: { page: 1, pageSize: 1 },
  });
  const [book] = data;

  if (book) {
    const favouritesCount = await FavouritesRepository.countByBook(id);
    res.sendSuccess({ data: { ...book, favouritesCount } });
  } else {
    res.sendError({ code: "BOOK_NOT_FOUND" });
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
    const created = await booksService.createBookWithNested({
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
      externalCoverUrl: body.externalCoverUrl,
      localCoverPath: body.localCoverPath,
      agents: body.agents,
      genres: body.genres,
      topics: body.topics,
      formats: body.formats,
    });
    if (created) {
      res.sendSuccess({ data: created, status: 201 });
    } else {
      res.sendError({ code: "BOOK_CREATION_ERROR" });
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
    externalCoverUrl: body.externalCoverUrl,
    localCoverPath: body.localCoverPath,
  });
  if (created) {
    res.sendSuccess({ data: created, status: 201 });
  } else {
    res.sendError({
      code: "BOOK_CREATION_ERROR",
    });
  }
}

async function deleteBook(req: Request, res: Response) {
  const id = Number(req.params.id);
  // Check if book exists before trying to delete it
  const deleted = await booksRepository.delete(id);
  if (deleted) {
    res.sendSuccess({ data: deleted });
  } else {
    res.sendError({ code: "BOOK_NOT_FOUND" });
  }
}

async function registerDownload(req: Request, res: Response) {
  const id = Number(req.params.id);
  const updated = await booksRepository.incrementPgDownloadCount(id);
  if (updated) {
    res.sendSuccess({
      data: { pgDownloadCount: updated.pgDownloadCount },
      status: 200,
    });
  } else {
    res.sendError({ code: "BOOK_NOT_FOUND" });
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

function sanitizeString(input: string | undefined): string {
  if (!input) return "";
  return input.replaceAll("'", "''").replaceAll("\n", "");
}

async function getFilterDomains(req: Request, res: Response) {
  const rows = await db
    .select({ name: domains.name })
    .from(domains)
    .orderBy(asc(domains.name));
  res.sendSuccess({ data: rows.map((r) => r.name) });
}

async function getFilterGenres(req: Request, res: Response) {
  const { q } = getValidatedQuery<FilterQueryParamsSchema>(res);
  const query = sanitizeString(q);
  const rows = await db
    .select({
      id: genres.id,
      name: genres.name,
      bookId: booksGenres.bookId,
    })
    .from(genres)
    .leftJoin(booksGenres, eq(genres.id, booksGenres.genreId))
    .where(q ? ilike(genres.name, `%${q}%`) : undefined)
    .orderBy(asc(genres.name));

  const grouped = new Map<number, { name: string; count: number }>();
  for (const row of rows) {
    const id = row.id!;
    const name = row.name!;
    if (!grouped.has(id)) grouped.set(id, { name, count: 0 });
    if (row.bookId != null) grouped.get(id)!.count++;
  }

  let sorted = Array.from(grouped.values()).sort((a, b) => {
    if (b.count !== a.count) return b.count - a.count;
    return a.name.localeCompare(b.name);
  });
  if (!q) sorted = sorted.slice(0, 10);
  res.sendSuccess({ data: sorted.map((r) => r.name) });
}

async function getFilterTopics(req: Request, res: Response) {
  const { q } = getValidatedQuery<FilterQueryParamsSchema>(res);
  const query = sanitizeString(q);
  const rows = await db
    .select({
      id: topics.id,
      name: topics.name,
      bookId: booksTopics.bookId,
    })
    .from(topics)
    .leftJoin(booksTopics, eq(topics.id, booksTopics.topicId))
    .where(q ? ilike(topics.name, `%${q}%`) : undefined)
    .orderBy(asc(topics.name));

  const grouped = new Map<number, { name: string; count: number }>();
  for (const row of rows) {
    const id = row.id!;
    const name = row.name!;
    if (!grouped.has(id)) grouped.set(id, { name, count: 0 });
    if (row.bookId != null) grouped.get(id)!.count++;
  }

  let sorted = Array.from(grouped.values()).sort((a, b) => {
    if (b.count !== a.count) return b.count - a.count;
    return a.name.localeCompare(b.name);
  });
  if (!q) sorted = sorted.slice(0, 10);
  res.sendSuccess({ data: sorted.map((r) => r.name) });
}

export default {
  getAllBooks,
  getBook,
  createBook,
  deleteBook,
  registerDownload,
  updateBook,
  getFilterDomains,
  getFilterGenres,
  getFilterTopics,
};
