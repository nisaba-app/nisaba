// Este archivo contiene funciones auxiliares reutilizables por todos los tests.

import { db } from "../db";
import { sql, count } from "drizzle-orm";
import * as readline from "readline/promises";
import {
    users,
    agents,
    domains,
    genres,
    topics,
    books,
    booksContributions,
    book_genres,
    booksTopics,
    formats,
    favourites,
    discussion,
    comments,
} from "../schema";


// ==========================================
// printTitle
// ==========================================

/** Imprime un título con separadores, igual que el encabezado de cada test. */

export function printTitle(title: string) {

    console.log("\n==========================================");
    console.log(`      ${title}`);
    console.log("==========================================");
}


// ==========================================
// printSeparator
// ==========================================

/** Imprime una línea separadora suelta, sin título. */

export function printSeparator() {

    console.log("==========================================");
}


// ==========================================
// printCounters
// ==========================================

/** Imprime el número de filas de cada tabla de la base de datos. */

export async function printCounters() {

    printTitle("CONTADORES DE TABLAS");

    const tables = [
        { name: "users", table: users },
        { name: "agents", table: agents },
        { name: "domains", table: domains },
        { name: "genres", table: genres },
        { name: "topics", table: topics },
        { name: "books", table: books },
        { name: "books_contributions", table: booksContributions },
        { name: "books_genres", table: book_genres },
        { name: "books_topics", table: booksTopics },
        { name: "formats", table: formats },
        { name: "favourites", table: favourites },
        { name: "discussions", table: discussion },
        { name: "comments", table: comments },
    ];

    console.log();

    for (const { name, table } of tables) {

        const [result] = await db
            .select({ total: count() })
            .from(table);

        console.log(`${name}: ${result.total}`);
    }

    console.log();
}


// ==========================================
// printTableSize
// ==========================================

/** Imprime el tamaño físico en disco (bytes/formato legible) de cada tabla. */

export async function printTableSize() {

    printTitle("TAMAÑO DE TABLAS");

    const tableNames = [
        "users",
        "agents",
        "domains",
        "genres",
        "topics",
        "books",
        "books_contributions",
        "books_genres",
        "books_topics",
        "formats",
        "favourites",
        "discussions",
        "comments",
    ];

    console.log();

    for (const name of tableNames) {

        const result = await db.execute(sql`
            SELECT pg_size_pretty(pg_total_relation_size(${name})) AS size
        `);

        const size = (result.rows[0] as { size: string }).size;

        console.log(`${name}: ${size}`);
    }

    console.log();
}


// ==========================================
// pause
// ==========================================

/** Pausa la ejecución hasta que el usuario pulse Enter. */

export async function pause(message = "Pulsa Enter para continuar...") {

    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
    });

    await rl.question(`\n${message}`);

    rl.close();
}


// ==========================================
// resetDatabase
// ==========================================

/**
 * Vacía todas las tablas en orden inverso a las dependencias,
 * sin depender de ON DELETE CASCADE.
 */

export async function resetDatabase() {

    printTitle("RESET DATABASE");

    console.log();

    await db.delete(comments);
    console.log("✓ comments vaciada");

    await db.delete(discussion);
    console.log("✓ discussions vaciada");

    await db.delete(favourites);
    console.log("✓ favourites vaciada");

    await db.delete(formats);
    console.log("✓ formats vaciada");

    await db.delete(booksTopics);
    console.log("✓ books_topics vaciada");

    await db.delete(book_genres);
    console.log("✓ book_genres vaciada");

    await db.delete(booksContributions);
    console.log("✓ books_contributions vaciada");

    await db.delete(books);
    console.log("✓ books vaciada");

    await db.delete(genres);
    console.log("✓ genres vaciada");

    await db.delete(topics);
    console.log("✓ topics vaciada");

    await db.delete(agents);
    console.log("✓ agents vaciada");

    await db.delete(domains);
    console.log("✓ domains vaciada");

    await db.delete(users);
    console.log("✓ users vaciada");

    console.log("\n✓ Base de datos reseteada.\n");
}