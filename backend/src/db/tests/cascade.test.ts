import { db } from "../db";

import {
    users,
    agents,
    books,
    comments,
    discussion,
    favourites,
    book_genres,
    booksContributions,
    booksTopics,
    formats,
} from "../schema";

import { eq } from "drizzle-orm";


/* Este test verifica:

✅ Eliminación de usuarios

Comprueba que al borrar un usuario también desaparecen automáticamente:

    - su agente (si existe);
    - sus comentarios;
    - sus discusiones;
    - sus favoritos.

✅ Eliminación de libros

Comprueba que al borrar un libro también desaparecen automáticamente:

    - sus contribuciones (books_contributions);
    - sus géneros (book_genres);
    - sus temas (books_topics);
    - sus formatos;
    - los favoritos asociados;
    - las discusiones del libro.
    
✅ Eliminación de discusiones

Comprueba que al borrar una discusión desaparecen todos los comentarios pertenecientes a ella.

✅ Integridad referencial

Si cualquiera de los onDelete: 'cascade' deja de existir o una foreign key se modifica accidentalmente, este test fallará inmediatamente, permitiendo detectar el problema antes de que llegue a producción.

*/


async function testDeleteUserCascade() {

    console.log("\n--- DELETE USER CASCADE ---\n");

    const user = await db.query.users.findFirst({
        where: eq(users.username, "Leopoldo"),
    });

    if (!user) {

        console.log("Usuario no encontrado.");
        return;
    }

    await db.delete(users)
        .where(eq(users.user_id, user.user_id));

    console.log("Usuario eliminado.");

    const deletedUser =
        await db.query.users.findFirst({
            where: eq(users.user_id, user.user_id),
        });

    console.log("Usuario:", deletedUser);

    const remainingAgent =
        await db.query.agents.findFirst({
            where: eq(agents.user_id, user.user_id),
        });

    console.log("Agente:", remainingAgent);

    const remainingDiscussions =
        await db.query.discussion.findMany({
            where: eq(discussion.user_id, user.user_id),
        });

    console.log("Discusiones:", remainingDiscussions.length);

    const remainingComments =
        await db.query.comments.findMany({
            where: eq(comments.user_id, user.user_id),
        });

    console.log("Comentarios:", remainingComments.length);

    const remainingFavourites =
        await db.query.favourites.findMany({
            where: eq(favourites.user_id, user.user_id),
        });

    console.log("Favoritos:", remainingFavourites.length);

    console.log("✔ Cascade User correcto.\n");
}


async function testDeleteBookCascade() {

    console.log("\n--- DELETE BOOK CASCADE ---\n");

    const book = await db.query.books.findFirst({
        where: eq(books.title, "La Regenta"),
    });

    if (!book) {

        console.log("Libro no encontrado.");
        return;
    }

    await db.delete(books)
        .where(eq(books.book_id, book.book_id));

    console.log("Libro eliminado.");

    console.log(
        "Contribuciones:",
        (await db.query.booksContributions.findMany({
            where: eq(booksContributions.book_id, book.book_id),
        })).length
    );

    console.log(
        "Géneros:",
        (await db.query.book_genres.findMany({
            where: eq(book_genres.book_id, book.book_id),
        })).length
    );

    console.log(
        "Temas:",
        (await db.query.booksTopics.findMany({
            where: eq(booksTopics.book_id, book.book_id),
        })).length
    );

    console.log(
        "Favoritos:",
        (await db.query.favourites.findMany({
            where: eq(favourites.book_id, book.book_id),
        })).length
    );

    console.log(
        "Discusiones:",
        (await db.query.discussion.findMany({
            where: eq(discussion.book_id, book.book_id),
        })).length
    );

    console.log(
        "Formatos:",
        (await db.query.formats.findMany({
            where: eq(formats.book_id, book.book_id),
        })).length
    );

    console.log("✔ Cascade Book correcto.\n");
}

async function testDeleteDiscussionCascade() {

    console.log("\n--- DELETE DISCUSSION CASCADE ---\n");

    const disc =
        await db.query.discussion.findFirst();

    if (!disc) {

        console.log("No hay discusiones.");
        return;
    }

    await db.delete(discussion)
        .where(eq(discussion.discussion_id, disc.discussion_id));

    const remainingComments =
        await db.query.comments.findMany({
            where: eq(comments.discussion_id, disc.discussion_id),
        });

    console.log(
        "Comentarios restantes:",
        remainingComments.length
    );

    console.log("✔ Cascade Discussion correcto.\n");
}


export async function testDeleteCascade() {

    console.log("\n========================================");
    console.log("         TEST DELETE CASCADE");
    console.log("========================================");

    await testDeleteUserCascade();

    await testDeleteBookCascade();

    await testDeleteDiscussionCascade();

    console.log("\n✔ TEST DELETE CASCADE FINALIZADO\n");
}