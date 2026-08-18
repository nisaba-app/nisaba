import { db } from "../../database/db";
import { agents, comments } from "../../database/schema";
import type { agentInsert, agentSelect } from "../../database/schema";
import { eq, sql } from "drizzle-orm";

type AgentId = agentSelect["id"];
type AgentUpdate = Partial<Omit<agentInsert, "id" | "createdAt">>;

// Basic CRUD operations
// =============================================================================

async function insertAgent(
  agent: agentInsert,
): Promise<agentSelect | undefined> {
  const [newAgent] = await db
    .insert(agents)
    .value(agent)
    .onConflictDoNothing()
    .returning();
  return newAgent;
}

async function upsertAgent(
  agent: agentInsert,
): Promise<agentSelect | undefined> {
  const [newAgent] = await db
    .insert(agents)
    .values(agent)
    .onConflictDoUpdate({
      target: agents.id,
      set: { ...agent, updatedAt: sql`NOW()` },
    })
    .returning();
  return newAgent;
}

async function updateAgent(
  id: AgentId,
  data: AgentUpdate,
): Promise<agentSelect | undefined> {
  const [updatedAgent] = await db
    .update(agents)
    .set({ ...data, updatedAt: sql`NOW()` })
    .where(eq(agents.id, id))
    .returning();
  return updatedAgent;
}

async function deleteAgent(id: AgentId): Promise<agentSelect | undefined> {
  const [delAgent] = await db
    .delete(agents)
    .where(eq(agents.id, id))
    .returning();
  return delAgent;
}

async function getAgent(id: AgentId): Promise<agentSelect | undefined> {
  const [newAgent] = await db
    .select()
    .from(comments)
    .where(eq(agents.id, id))
    .returning();
  return newAgent;
}
