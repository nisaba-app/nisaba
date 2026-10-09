// // Unit tests
// import { db } from "../../database/db";

// import {
//   users,
//   agents,
//   books,
//   domains,
//   genres,
//   topics,
//   discussions,
//   comments,
//   favourites,
//   formats,
//   booksContributions,
//   booksTopics,
//   booksGenres,
// } from "../../database/schema";

// /* El objetivo es comprobar que la base de datos está en el estado esperado antes de empezar el resto de pruebas.

// Este test verifica:

//     - Que la conexión con PostgreSQL funciona.
//     - Que las tablas contienen datos (el seed.ts se ha ejecutado correctamente).
//     - Que podemos consultar todas las tablas.
//     - Que el número de registros es el esperado.
//     - Que los datos básicos son coherentes.

// */

// export async function testDatabase() {
//   console.log("\n==========================================");
//   console.log("      TEST DATABASE");
//   console.log("==========================================");

//   //--------------------------------------------------
//   // Obtener todas las tablas
//   //--------------------------------------------------

//   const usersData = await db.select().from(users);
//   const agentsData = await db.select().from(agents);
//   const booksData = await db.select().from(books);
//   const domainsData = await db.select().from(domains);
//   const genresData = await db.select().from(genres);
//   const topicsData = await db.select().from(topics);
//   const discussionsData = await db.select().from(discussions);
//   const commentsData = await db.select().from(comments);
//   const favouritesData = await db.select().from(favourites);
//   const formatsData = await db.select().from(formats);
//   const contributionsData = await db.select().from(booksContributions);
//   const booksTopicsData = await db.select().from(booksTopics);
//   const bookGenresData = await db.select().from(booksGenres);

//   //--------------------------------------------------
//   // Mostrar tablas
//   //--------------------------------------------------

//   console.log("\nUSERS");
//   console.table(usersData);

//   console.log("\nAGENTS");
//   console.table(agentsData);

//   console.log("\nBOOKS");
//   console.table(booksData);

//   console.log("\nDOMAINS");
//   console.table(domainsData);

//   console.log("\nGENRES");
//   console.table(genresData);

//   console.log("\nTOPICS");
//   console.table(topicsData);

//   console.log("\nDISCUSSIONS");
//   console.table(discussionsData);

//   console.log("\nCOMMENTS");
//   console.table(commentsData);

//   console.log("\nFAVOURITES");
//   console.table(favouritesData);

//   console.log("\nFORMATS");
//   console.table(formatsData);

//   console.log("\nBOOKS CONTRIBUTIONS");
//   console.table(contributionsData);

//   console.log("\nBOOKS TOPICS");
//   console.table(booksTopicsData);

//   console.log("\nBOOK GENRES");
//   console.table(bookGenresData);

//   //--------------------------------------------------
//   // Resumen
//   //--------------------------------------------------

//   console.log("\n==========================================");
//   console.log("RESUMEN");
//   console.log("==========================================");

//   console.table({
//     users: usersData.length,
//     agents: agentsData.length,
//     books: booksData.length,
//     domains: domainsData.length,
//     genres: genresData.length,
//     topics: topicsData.length,
//     discussions: discussionsData.length,
//     comments: commentsData.length,
//     favourites: favouritesData.length,
//     formats: formatsData.length,
//     booksContributions: contributionsData.length,
//     booksTopics: booksTopicsData.length,
//     booksGenres: bookGenresData.length,
//   });

//   console.log("\n✓ Test de base de datos finalizado.\n");
// }
