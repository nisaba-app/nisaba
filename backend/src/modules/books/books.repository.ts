// -----------------------------------------------------------------------------
// Book Repository
//
// Repository pattern for book entities. CRUD and lookup methods are implemented
// explicitly against the books table. All mutating methods use .returning() so
// the affected row is returned.
//
// Core CRUD (by primary key id):
//   - insert(values)           → create new row, return row
//   - update(id, values)       → update by primary key, return row
//   - delete(id)               → delete by primary key, return row
//   - getById(id)              → fetch by primary key, return row
//   - upsertById(values)       → insert or update by primary key, return row
//
// Entity-specific methods (Project Gutenberg unique key):
//   - getByPgId(pgId)          → fetch by pg_id, return row
//   - upsertByPgId(values)     → insert or update by pg_id, return row
// -----------------------------------------------------------------------------
import { db } from "../../database/db";
import { books } from "../../database/schema";
import type { booksInsert, booksSelect } from "../../database/schema";
import { eq, sql } from "drizzle-orm";

export const booksRepository = {
  async getById(id: number): Promise<booksSelect | undefined> {
    const [row] = await db
      .select()
      .from(books)
      .where(eq(books.id, id))
      .limit(1);
    return row;
  },

  async insert(values: booksInsert): Promise<booksSelect | undefined> {
    const [row] = await db.insert(books).values(values).returning();
    return row;
  },

  async update(
    id: number,
    values: Partial<Omit<booksInsert, "id">>,
  ): Promise<booksSelect | undefined> {
    const [row] = await db
      .update(books)
      .set(values)
      .where(eq(books.id, id))
      .returning();
    return row;
  },

  async delete(id: number): Promise<booksSelect | undefined> {
    const [row] = await db.delete(books).where(eq(books.id, id)).returning();
    return row;
  },

  async upsertById(
    values: booksInsert & { id: number },
  ): Promise<booksSelect | undefined> {
    const [row] = await db
      .insert(books)
      .values(values)
      .onConflictDoUpdate({
        target: books.id,
        set: { ...values, updatedAt: sql`NOW()` },
      })
      .returning();
    return row;
  },

  async getByPgId(pgId: number): Promise<booksSelect | undefined> {
    const [row] = await db
      .select()
      .from(books)
      .where(eq(books.pg_id, pgId))
      .limit(1);
    return row;
  },

  async list(): Promise<booksSelect[]> {
    return db.select().from(books);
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