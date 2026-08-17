import { db } from "../db";
import { books, booksContributions, agents } from "../schema";
import { ilike, and, eq, gte, lte, inArray} from "drizzle-orm";


interface bookFilters {
    title?: string;
    lang_code?: string;
    domain_id?: number;
    view_count?: number;
    date_s?: Date;
    date_e?: Date; 
    agent_name?: string;
}

export async function searchBooks(filters: bookFilters) {
    const conditions = [];

    if (filters.title){
        conditions.push(ilike(books.title, `%${filters.title}%`));          // ilike es para búsquedas con texto que contenga el string.
    }

    if (filters.lang_code){
        conditions.push(eq(books.lang_code, filters.lang_code));            // eq es para búsquedas exactas del texto.
    }

    if (filters.domain_id){
        conditions.push(eq(books.domain_id, filters.domain_id));
    }
 
    if (filters.view_count){
        conditions.push(gte(books.view_count, filters.view_count))
    }

    if (filters.date_s){
        conditions.push(gte(books.issued_date, filters.date_s))
    }

    if (filters.date_e){
        conditions.push(lte(books.issued_date, filters.date_e))
    }

    if (filters.agent_name){
        const booksByAgents = db.select( {bookId: booksContributions.book_id })
        .from(booksContributions)
        .innerJoin(agents, eq(booksContributions.agent_id, agents.agent_id))
        .where(ilike(agents.name, `%${filters.agent_name}%`))

        conditions.push(inArray(books.book_id, booksByAgents ))
    }

    return db.select().from(books).where(conditions.length ? and(...conditions) : undefined);
}
