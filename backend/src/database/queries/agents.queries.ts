import { PgColumn, PgTable } from "drizzle-orm/pg-core";
import { db } from "../db"
import { agents, booksContributions, books } from "../schema"
import { ilike, and, gte, lte, arrayContains, eq, inArray } from "drizzle-orm"

interface agentFilter {
    name?: string;
    aliases?: string;
    date_start_after?: string;
    date_end_before?: string;
    book_title?: string;
}


type Hop = {
    table: PgTable;
    on: [PgColumn, PgColumn];           // Enlace entre la columna de la tabla anterior y la columna de la tabla actual.
}

type SearchableField = {
    type: "direct";
    column: PgColumn;
} | {
    type: "relation";
    bridgeTable: PgTable;
    bridgeFk: PgColumn;
    relatedTable: PgTable;
    relatedFk: PgColumn;
    relatedColumn: PgColumn;
};

const agentSearchFields: Record<string, SearchableField> = {
    name:       {type: "direct", column: agents.name},
    aliases:    {type: "direct", column: agents.aliases},
    title_book: {
        type: "relation",
        bridgeTable: booksContributions,
        bridgeFk: booksContributions.agent_id,
        relatedTable: books,
        relatedFk: booksContributions.book_id,
        relatedColumn: books.title,
    },
};


export async function searchAgents(filters: agentFilter){
    
    const conditions = [];

    if(filters.name){
        conditions.push(ilike(agents.name, `%${filters.name}%`));
    }

    if(filters.aliases){
        conditions.push(arrayContains(agents.aliases, [filters.aliases]));
    }

    if(filters.date_start_after){
        conditions.push(gte(agents.date_start, filters.date_start_after));
    }

    if(filters.date_end_before){
        conditions.push(lte(agents.date_end, filters.date_end_before));
    }

    if(filters.book_title){
         const agentsIdWithBooks = db.select({ agentId: booksContributions.agent_id })
        .from(booksContributions)
        .innerJoin(books, eq(booksContributions.book_id, books.book_id))
        .where(ilike(books.title, `%${filters.book_title}%`));

        conditions.push(inArray(agents.agent_id, agentsIdWithBooks));
    }

    return db.select().from(agents).where(conditions.length ? and(...conditions) : undefined);
}
