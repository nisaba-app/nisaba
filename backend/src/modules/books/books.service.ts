// -----------------------------------------------------------------------------
// Book Service
//
// Orchestrates nested creation that spans multiple repositories.
// The repository stays uncarved; this service lets the data flow naturally.
// -----------------------------------------------------------------------------
import { db } from "../../database/db";
import {
  books,
  formats,
  booksContributions,
  booksGenres,
  booksTopics,
} from "../../database/schema";
import { agentsRepository } from "../agents/agents.repository";
import { genresRepository } from "../genres/genres.repository";
import { topicsRepository } from "../topics/topics.repository";
import type { booksSelect, booksInsert } from "../../database/schema";

export interface BookNestedInput {
  title: string;
  description?: string;
  langCode: string;
  pgId?: number;
  domainId?: number;
  issuedDate?: string;
  licenseStatement?: string;
  viewCount?: number;
  downloadCount?: number;
  pgDownloadCount?: number;
  mdCoverImageUrl?: string;
  smCoverImageUrl?: string;
  lgCoverImageUrl?: string;
  agents?: Array<{ name: string; role: string }>;
  genres?: string[];
  topics?: string[];
  formats?: Array<{ mimeType: string; fileUrl: string }>;
}

export const booksService = {
  async createBookWithNested(
    data: BookNestedInput,
  ): Promise<booksSelect | undefined> {
    return await db.transaction(async (tx) => {
      const bookValues: booksInsert = {
        title: data.title,
        description: data.description ?? null,
        langCode: data.langCode,
        pgId: data.pgId ?? null,
        domainId: data.domainId ?? null,
        issuedDate: data.issuedDate ?? null,
        licenseStatement: data.licenseStatement ?? "unknown",
        viewCount: data.viewCount ?? 0,
        downloadCount: data.downloadCount ?? 0,
        pgDownloadCount: data.pgDownloadCount ?? 0,
        mdCoverImageUrl: data.mdCoverImageUrl ?? null,
        smCoverImageUrl: data.smCoverImageUrl ?? null,
        lgCoverImageUrl: data.lgCoverImageUrl ?? null,
      };

      const [book] = await tx.insert(books).values(bookValues).returning();

      if (!book) return undefined;

      for (const a of data.agents ?? []) {
        const agent = await agentsRepository.findOrCreateByName(a.name, tx);
        await tx.insert(booksContributions).values({
          bookId: book.id,
          agentId: agent.id,
          role: a.role,
        });
      }

      if (data.domainId && data.genres) {
        for (const g of data.genres) {
          const genre = await genresRepository.findOrCreateByName(g, tx);
          await tx.insert(booksGenres).values({
            bookId: book.id,
            genreId: genre.id,
          });
        }
      }

      for (const t of data.topics ?? []) {
        const topic = await topicsRepository.findOrCreateByName(t, tx);
        await tx.insert(booksTopics).values({
          bookId: book.id,
          topicId: topic.id,
        });
      }

      for (const f of data.formats ?? []) {
        await tx.insert(formats).values({
          bookId: book.id,
          mimeType: f.mimeType,
          fileUrl: f.fileUrl,
        });
      }

      return book;
    });
  },
};
