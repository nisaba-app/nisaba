// -----------------------------------------------------------------------------
// Book API controllers.
// All handlers delegate to the book repository for CRUD operations.
// -----------------------------------------------------------------------------

import type { Request, Response } from "express";
import { db } from "@/database/db";
import { ilike, asc, desc, eq, count, inArray } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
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
import { isTopicId } from "../search/search.service";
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

async function getFilterDomains(req: Request, res: Response) {
  const rows = await db
    .select({ name: domains.name })
    .from(domains)
    .orderBy(asc(domains.name));
  res.sendSuccess({
    data: rows.map((r) => ({ value: r.name, label: r.name })),
  });
}

async function getFilterGenres(req: Request, res: Response) {
  const { q } = getValidatedQuery<FilterQueryParamsSchema>(res);
  const rows = await db
    .select({
      name: genres.name,
      count: count(booksGenres.bookId),
    })
    .from(genres)
    .leftJoin(booksGenres, eq(genres.id, booksGenres.genreId))
    .where(q ? ilike(genres.name, `%${q}%`) : undefined)
    .groupBy(genres.id, genres.name)
    .orderBy(desc(count(booksGenres.bookId)), asc(genres.name))
    .limit(20);

  res.sendSuccess({
    data: rows.map((r) => ({ value: r.name, label: r.name })),
  });
}

const MAX_TOPIC_IDS = 100;

function parseTopicIds(value: string | string[]): number[] {
  const entries = Array.isArray(value) ? value : [value];
  const ids: number[] = [];

  for (const entry of entries) {
    if (!isTopicId(entry)) continue;
    const id = Number(entry);
    if (ids.includes(id)) continue;
    ids.push(id);
    if (ids.length === MAX_TOPIC_IDS) break;
  }

  return ids;
}

async function getFilterTopics(req: Request, res: Response) {
  const { q, ids } = getValidatedQuery<FilterQueryParamsSchema>(res);
  const parentTopics = alias(topics, "parent_topics");

  if (ids !== undefined) {
    const topicIds = parseTopicIds(ids);
    if (topicIds.length === 0) {
      res.sendSuccess({ data: [] });
      return;
    }

    const rows = await db
      .select({
        id: topics.id,
        name: topics.name,
        parentName: parentTopics.name,
      })
      .from(topics)
      .leftJoin(parentTopics, eq(parentTopics.id, topics.parentId))
      .where(inArray(topics.id, topicIds))
      .orderBy(asc(topics.name));

    res.sendSuccess({
      data: rows.map((r) => ({
        value: String(r.id),
        label: r.name,
        ...(r.parentName ? { parentLabel: r.parentName } : {}),
      })),
    });
    return;
  }

  const rows = await db
    .select({
      id: topics.id,
      name: topics.name,
      parentName: parentTopics.name,
      count: count(booksTopics.bookId),
    })
    .from(topics)
    .leftJoin(parentTopics, eq(parentTopics.id, topics.parentId))
    .leftJoin(booksTopics, eq(booksTopics.topicId, topics.id))
    .where(q ? ilike(topics.name, `%${q}%`) : undefined)
    .groupBy(topics.id, topics.name, parentTopics.name)
    .orderBy(desc(count(booksTopics.bookId)), asc(topics.name))
    .limit(20);

  res.sendSuccess({
    data: rows.map((r) => ({
      value: String(r.id),
      label: r.name,
      ...(r.parentName ? { parentLabel: r.parentName } : {}),
    })),
  });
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
