import { db } from "../db"
import { agents, booksContributions, books } from "../schema"
import { type SearchableField, buildConditions} from "./search-engine"
import { and } from "drizzle-orm"
import { seed } from "../seed"
import { testAgents } from "../../modules/agents/agents.test"


 // Actualización del mapa con el operador de cada campo.

 const AgentSearchFields: Record<string, SearchableField> = {
    
    name: { type: "direct", column: agents.name, operator: "ilike"},

    aliases: { type: "direct", column: agents.aliases, operator: "arrayContains"},

    id: { type: "direct", column: agents.id, operator: "eq"},

    pg_id: { type: "direct", column: agents.pg_id, operator: "eq"},

    date_start_after: { type: "direct", column: agents.birth_date, operator: "gte"},

    date_end_before: { type: "direct", column: agents.death_date, operator: "lte"},

    created_at: { type: "direct", column: agents.created_at, operator: "eq"},
    
    updated_at: { type: "direct", column: agents.updated_at, operator: "eq"},

    books_name: {
        type: "relation",
        path: [
            { table: booksContributions, on: [agents.id, booksContributions.agent_id] },
            { table: books, on: [booksContributions.book_id, books.id]},
        ],
        column: books.title,
        operator: "ilike",
    },
 }


 export async function searchAgents(filters: Record<string, unknown>) {
    const conditions = buildConditions(AgentSearchFields, filters);
    
    return db.select().from(agents).where(conditions.length ? and(...conditions) : undefined);
 }