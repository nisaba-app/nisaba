import { db } from "../../database/db";
import { books } from "../../database/schema";
import type { booksInsert, booksSelect } from "../../database/schema";
import { eq, sql } from "drizzle-orm";
import { createBaseRepository } from "../../lib/repository/base";

const base = createBaseRepository(books);

export const booksRepository = {
  ...base,

  async getByPgId(pgId: number): Promise<booksSelect | undefined> {
    const [row] = await db
      .select()
      .from(books)
      .where(eq(books.pg_id, pgId))
      .limit(1);
    return row;
  },

  async upsertByPgId(values: booksInsert): Promise<booksSelect | undefined> {
    const [row] = await db
      .insert(books)
      .values(values)
      .onConflictDoUpdate({
        target: books.pg_id,
        set: { ...values, updatedAt: sql`NOW()` },
      })
      .returning();
    return row;
  },
};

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
