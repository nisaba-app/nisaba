// WHERE ALL DRIZZLE CRUD OPERATIONS ARE

import { eq, type ExtractTablesWithRelations } from "drizzle-orm";
import { agents, books, booksContributions } from "../../database/schema";
import type {
  AgentFormSchema,
  BookWithAgentFormSchema,
} from "../../validation/books.validationSchema";
import type { PgTransaction } from "drizzle-orm/pg-core";
import type { NodePgQueryResultHKT } from "drizzle-orm/node-postgres";
import { db } from "../../database/db";

// TO DO: For a future book creation form

/* type Transaction = PgTransaction<
  NodePgQueryResultHKT,
  typeof import("../../database/schema"),
  ExtractTablesWithRelations<typeof import("../../database/schema")>
>;

async function findOrCreateAgent(tx: Transaction, a: AgentFormSchema) {
  const existing = await tx
    .select()
    .from(agents)
    .where(eq(agents.name, a.name));
  if (existing.length > 0) return existing[0];
  const [newAgent] = await tx
    .insert(agents)
    .values({ name: a.name })
    .returning();
  return newAgent;
}

export async function createBookWithAgents(data: BookWithAgentFormSchema) {
  return await db.transaction(async (tx) => {
    const { agents, ...book } = data;
    const resolvedAgents = [];
    for (const a of agents) {
      resolvedAgents.push(await findOrCreateAgent(tx, a));
    }

    const [insertedBook] = await tx
      .insert(books)
      .values({ ...book })
      .returning();

    await Promise.all(
      resolvedAgents.map((a, i) => {
        tx.insert(booksContributions).values({
          agent_id: a.id,
          book_id: insertedBook.id,
          role: data.agents[i].role,
        });
      }),
    );

    return { book: insertedBook, agents: resolvedAgents };
  });
} */
