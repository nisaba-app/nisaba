import { db } from "../db";
import { books } from "../schema";
import { eq } from "drizzle-orm";


/* Este test verifica:

✅ Tabla books
    - Inserción correcta de libros.
    - Consulta completa de todos los registros.
    - Búsqueda de un libro concreto mediante findFirst().

✅ Integridad de los datos
    - book_id
    - pg_id
    - title
    - lang_code
    - issued_date
    - domain_id
    - view_count
    - download_count
    - created_at
    - updated_at

✅ Relaciones

Comprueba que funcionan correctamente todas las relaciones declaradas en relations.ts:

    - books → domain
    - books → books_contributions → agents
    - books → book_genres → genres
    - books → books_topics → topics
    - books → formats
    - books → favourites → users
    - books → discussions → users

✅ Consistencia de los datos

Permite detectar rápidamente errores como:

    - una foreign key mal definida;
    - una relación olvidada en relations.ts;
    - un seed incompleto;
    - un libro sin autor;
    - un libro sin dominio;
    - un formato mal asociado;
    - una discusión huérfana;
    - un favorito sin usuario.

*/


export async function testBooks() {

    console.log("\n========================================");
    console.log("             TEST BOOKS");
    console.log("========================================");

    //
    // TABLA
    //

    const allBooks = await db.select().from(books);

    console.log("\nTodos los libros\n");
    console.table(allBooks);

    console.log(`Total: ${allBooks.length}\n`);

    //
    // BÚSQUEDA
    //

    const regenta = await db.query.books.findFirst({
        where: eq(books.title, "La Regenta"),
    });

    if (!regenta) {

        console.error("❌ No se encontró el libro.");
        return;
    }

    console.log("✔ Libro encontrado\n");

    console.log(regenta);

    //
    // CAMPOS IMPORTANTES
    //

    console.log("\nDatos importantes\n");

    console.log(`ID: ${regenta.book_id}`);
    console.log(`Título: ${regenta.title}`);
    console.log(`Idioma: ${regenta.lang_code}`);
    console.log(`Dominio: ${regenta.domain_id}`);
    console.log(`Project Gutenberg: ${regenta.pg_id}`);
    console.log(`Visualizaciones: ${regenta.view_count}`);
    console.log(`Descargas: ${regenta.download_count}`);
    console.log(`Fecha publicación: ${regenta.issued_date}`);
    console.log(`Creado: ${regenta.created_at}`);
    console.log(`Actualizado: ${regenta.updated_at}`);

    //
    // RELACIÓN DOMAIN
    //

    console.log("\nDominio\n");

    const booksWithDomain = await db.query.books.findMany({
        with: {
            domain: true,
        },
    });

    for (const book of booksWithDomain) {

        console.log(book.title);

        if (book.domain)
            console.log(`   Dominio: ${book.domain.name}`);

        console.log();
    }

    //
    // RELACIÓN AGENTS
    //

    console.log("\nAutores y colaboradores\n");

    const booksWithAgents = await db.query.books.findMany({
        with: {
            agents: {
                with: {
                    agent: true,
                },
            },
        },
    });

    for (const book of booksWithAgents) {

        console.log(book.title);

        for (const contribution of book.agents) {

            console.log(
                `   • ${contribution.agent.name} (${contribution.role})`
            );
        }

        console.log();
    }

    //
    // RELACIÓN GÉNEROS
    //

    console.log("\nGéneros\n");

    const booksWithGenres = await db.query.books.findMany({
        with: {
            genres: {
                with: {
                    genre: true,
                },
            },
        },
    });

    for (const book of booksWithGenres) {

        console.log(book.title);

        for (const genre of book.genres) {

            console.log(`   • ${genre.genre.category}`);
        }

        console.log();
    }

    //
    // RELACIÓN TOPICS
    //

    console.log("\nTemas\n");

    const booksWithTopics = await db.query.books.findMany({
        with: {
            topics: {
                with: {
                    topic: true,
                },
            },
        },
    });

    for (const book of booksWithTopics) {

        console.log(book.title);

        for (const topic of book.topics) {

            console.log(`   • ${topic.topic.name}`);
        }

        console.log();
    }

    //
    // RELACIÓN FORMATS
    //

    console.log("\nFormatos\n");

    const booksWithFormats = await db.query.books.findMany({
        with: {
            formats: true,
        },
    });

    for (const book of booksWithFormats) {

        console.log(book.title);

        for (const format of book.formats) {

            console.log(
                `   • ${format.mime_type}`
            );
        }

        console.log();
    }

    //
    // RELACIÓN FAVORITOS
    //

    console.log("\nUsuarios que lo tienen en favoritos\n");

    const booksWithFavourites = await db.query.books.findMany({
        with: {
            favourites: {
                with: {
                    user: true,
                },
            },
        },
    });

    for (const book of booksWithFavourites) {

        console.log(book.title);

        for (const favourite of book.favourites) {

            console.log(`   ★ ${favourite.user.username}`);
        }

        console.log();
    }

    //
    // RELACIÓN DISCUSIONES
    //

    console.log("\nDiscusiones\n");

    const booksWithDiscussions = await db.query.books.findMany({
        with: {
            discussions: {
                with: {
                    user: true,
                },
            },
        },
    });

    for (const book of booksWithDiscussions) {

        console.log(book.title);

        for (const discussion of book.discussions) {

            console.log(
                `   • ${discussion.title} (${discussion.user.username})`
            );
        }

        console.log();
    }

    //
    // ESTADÍSTICAS
    //

     console.log("\nResumen\n");

    const booksSummary = await db.query.books.findMany({
        with: {
            agents: true,
            genres: true,
            favourites: true,
            discussions: true,
        },
    });

    for (const book of booksSummary) {

        console.log(book.title);

        console.log(`   Autores: ${book.agents.length}`);
        console.log(`   Géneros: ${book.genres.length}`);
        console.log(`   Favoritos: ${book.favourites.length}`);
        console.log(`   Discusiones: ${book.discussions.length}`);
        console.log();
    }

    console.log("✔ TEST BOOKS FINALIZADO\n");
}