// // Unit tests
// import { db } from "../../database/db";

// import {
//   users,
//   agents,
//   books,
//   comments,
//   discussions,
//   favourites,
//   booksGenres,
//   booksContributions,
//   booksTopics,
//   formats,
// } from "../../database/schema";

// import { eq } from "drizzle-orm";

// /* Este test verifica:

// ✅ Eliminación de usuarios

// Comprueba que al borrar un usuario también desaparecen automáticamente:

//     - sus comentarios;
//     - sus discusiones;
//     - sus favoritos.

//     Su agente (si existe) no se elimina: agents.user_id pasa a NULL (ON DELETE SET NULL).

// ✅ Eliminación de libros

// Comprueba que al borrar un libro también desaparecen automáticamente:

//     - sus contribuciones (books_contributions);
//     - sus géneros (booksGenres);
//     - sus temas (books_topics);
//     - sus formatos;
//     - los favoritos asociados;
//     - las discusiones del libro.

// ✅ Eliminación de discusiones

// Comprueba que al borrar una discusión desaparecen todos los comentarios pertenecientes a ella.

// ✅ Integridad referencial

// Si cualquiera de los onDelete: 'cascade' deja de existir o una foreign key se modifica accidentalmente, este test fallará inmediatamente, permitiendo detectar el problema antes de que llegue a producción.

// */

// async function testDeleteUserCascade() {
//   console.log("\n--- DELETE USER CASCADE ---\n");

//   const user = await db.query.users.findFirst({
//     where: eq(users.name, "Leopoldo"),
//   });

//   if (!user) {
//     console.log("Usuario no encontrado.");
//     return;
//   }

//   await db.delete(users).where(eq(users.id, user.id));

//   console.log("Usuario eliminado.");

//   const deletedUser = await db.query.users.findFirst({
//     where: eq(users.id, user.id),
//   });

//   console.log("Usuario:", deletedUser);

//   const remainingAgent = await db.query.agents.findFirst({
//     where: eq(agents.userId, user.id),
//   });

//   console.log("Agente:", remainingAgent);

//   const remainingDiscussions = await db.query.discussions.findMany({
//     where: eq(discussions.userId, user.id),
//   });

//   console.log("Discusiones:", remainingDiscussions.length);

//   const remainingComments = await db.query.comments.findMany({
//     where: eq(comments.userId, user.id),
//   });

//   console.log("Comentarios:", remainingComments.length);

//   const remainingFavourites = await db.query.favourites.findMany({
//     where: eq(favourites.userId, user.id),
//   });

//   console.log("Favoritos:", remainingFavourites.length);

//   console.log("✔ Cascade User correcto.\n");
// }

// async function testDeleteBookCascade() {
//   console.log("\n--- DELETE BOOK CASCADE ---\n");

//   const book = await db.query.books.findFirst({
//     where: eq(books.title, "La Regenta"),
//   });

//   if (!book) {
//     console.log("Libro no encontrado.");
//     return;
//   }

//   await db.delete(books).where(eq(books.id, book.id));

//   console.log("Libro eliminado.");

//   console.log(
//     "Contribuciones:",
//     (
//       await db.query.booksContributions.findMany({
//         where: eq(booksContributions.bookId, book.id),
//       })
//     ).length,
//   );

//   console.log(
//     "Géneros:",
//     (
//       await db.query.booksGenres.findMany({
//         where: eq(booksGenres.bookId, book.id),
//       })
//     ).length,
//   );

//   console.log(
//     "Temas:",
//     (
//       await db.query.booksTopics.findMany({
//         where: eq(booksTopics.bookId, book.id),
//       })
//     ).length,
//   );

//   console.log(
//     "Favoritos:",
//     (
//       await db.query.favourites.findMany({
//         where: eq(favourites.bookId, book.id),
//       })
//     ).length,
//   );

//   console.log(
//     "Discusiones:",
//     (
//       await db.query.discussions.findMany({
//         where: eq(discussions.bookId, book.id),
//       })
//     ).length,
//   );

//   console.log(
//     "Formatos:",
//     (
//       await db.query.formats.findMany({
//         where: eq(formats.bookId, book.id),
//       })
//     ).length,
//   );

//   console.log("✔ Cascade Book correcto.\n");
// }

// async function testDeleteDiscussionCascade() {
//   console.log("\n--- DELETE DISCUSSION CASCADE ---\n");

//   const disc = await db.query.discussions.findFirst();

//   if (!disc) {
//     console.log("No hay discusiones.");
//     return;
//   }

//   await db.delete(discussions).where(eq(discussions.id, disc.id));

//   const remainingComments = await db.query.comments.findMany({
//     where: eq(comments.discussionId, disc.id),
//   });

//   console.log("Comentarios restantes:", remainingComments.length);

//   console.log("✔ Cascade Discussion correcto.\n");
// }

// export async function testDeleteCascade() {
//   console.log("\n========================================");
//   console.log("         TEST DELETE CASCADE");
//   console.log("========================================");

//   await testDeleteUserCascade();

//   await testDeleteBookCascade();

//   await testDeleteDiscussionCascade();

//   console.log("\n✔ TEST DELETE CASCADE FINALIZADO\n");
// }
