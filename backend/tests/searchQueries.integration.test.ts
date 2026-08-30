// // export async function testAgents() {
// //   console.log("\n========================================");
// //   console.log("             TEST AGENTS");
// //   console.log("========================================");

// //   /*
// //   // Caso 1: sin filtros -> todos los agentes
// //   const allAgents = await searchAgents({});
// //   console.log(`\nSin filtros: ${allAgents.length} resultados`);
// //   console.table(allAgents);

// //   // Caso 2: por nombre parcial
// //   const byName = await searchAgents({ name: "leopoldo" });
// //   console.log(`\nPor nombre "leopoldo": ${byName.length} resultados`);
// //   console.table(byName);

// //   // Caso 3: por el título de un libro relacionado (salto)
// //   const byBook = await searchAgents({ booksTitle: "regenta" });
// //   console.log(`\nAgentes relacionados con libro "regenta": ${byBook.length} resultados`);
// //   console.table(byBook);

// //   console.log("\n✔ TEST AGENTS FINALIZADO\n");*/

// //   // Caso 4: por el género de un libro relacionado (salto)
// //   const byALot = await searchAgents(
// //     {
// //       domain: "fiction",
// //       genres: "poetry",
// //       topic: "England",
// //       dateStartBefore: 1863,
// //       dateEndAfter: 1850,
// //     },
// //     { page: 1, pageSize: 100 },
// //     { by: "deathDate", dir: "asc" },
// //   );
// //   console.log(
// //     `\nAgentes relacionados el género "Drama": ${byALot.length} resultados`,
// //   );
// //   console.table(byALot);

// //   console.log("\n✔ TEST AGENTS FINALIZADO\n");
// // }

// export async function testBooks() {
//   console.log("\n========================================");
//   console.log("             TEST BOOKS");
//   console.log("========================================");

//   // Caso 1: sin filtros, con paginación y orden descendente
//   const allBooks = await searchBooks(
//     {},
//     { page: 1, pageSize: 20 },
//     { by: "id", dir: "desc" },
//   );
//   console.log(
//     `\nSin filtros (página 1, 2 por página, orden desc): ${allBooks.length} resultados`,
//   );
//   console.log(allBooks);

//   // Caso 2: por título parcial
//   const byTitle = await searchBooks(
//     { title: "Divine", langCode: "en" },
//     {},
//     { by: "pg_download_count", dir: "desc" },
//   );
//   console.log(`\nPor descargas en pg": ${byTitle.length} resultados`);
//   console.log(byTitle);

//   // Caso 3: por el agente (salto)
//   const byAgent = await searchBooks({ agents: "Shake" });
//   console.log(
//     `\nLibros relacionados con el agente "shake": ${byAgent.length} resultados`,
//   );
//   console.log(byAgent);

//   // Caso 4: amalgama de parámetros.
//   const byEverything = await searchBooks({ domain: "fiction", genres: "" });
//   console.log(
//     `\nLibros relacionados con el agente "shake": ${byEverything.length} resultados`,
//   );
//   console.log(byEverything);

//   /*
//   // Caso 4: por el género (salto)
//   const byGenre = await searchBooks({ genres: "Drama" });
//   console.log(`\nLibros relacionados con el género "Drama": ${byGenre.length} resultados`);
//   console.table(byGenre);

//   // Caso 5: combinando varios filtros directos a la vez
//   const combinedDirect = await searchBooks({
//     lang_code: "epub",
//     view_count_min: 0,
//   });
//   console.log(
//     `\nCombinado (lang_code + view_count_min): ${combinedDirect.length} resultados`,
//   );
//   console.table(combinedDirect);

//   // Caso 6: combinando un filtro directo con un salto (agente + género)
//   const combinedRelations = await searchBooks({
//     agents: "leo",
//     genres: "Drama",
//   });
//   console.log(
//     `\nCombinado (agente "leo" + género "Drama"): ${combinedRelations.length} resultados`,
//   );
//   console.table(combinedRelations);

//   // Caso 7: rango de fechas de publicación
//   const byDateRange = await searchBooks({
//     issued_date_after: new Date("1800-01-01"),
//     issued_date_before: new Date("2000-01-01"),
//   });
//   console.log(`\nPublicados entre 1800-2000: ${byDateRange.length} resultados`);
//   console.table(byDateRange);

//   // Caso 8: array (alternative_titles) - ajusta el valor a uno real de tu seed si lo usas
//   const byAltTitle = await searchBooks({ alternative_titles: "algún título alternativo real" });
//   console.log(`\nPor título alternativo: ${byAltTitle.length} resultados`);
//   console.table(byAltTitle);

//   // Caso 9: por formato (salto, operador eq)
//   const byFormat = await searchBooks({ formats: "application/epub+zip" }); // ajusta al mime_type real de tu seed
//   console.log(`\nPor formato: ${byFormat.length} resultados`);
//   console.table(byFormat);

//   // Caso 10: por discusión (salto)
//   const byDiscussion = await searchBooks({ discussions: "Regenta" });
//   console.log(`\nLibros con discusiones sobre "Regenta": ${byDiscussion.length} resultados`);
//   console.table(byDiscussion);

//   // Caso 11: por comentario (2 saltos: discussion -> comments)
//   const byComment = await searchBooks({ comments: "acuerdo" });
//   console.log(`\nLibros con comentarios que contienen "acuerdo": ${byComment.length} resultados`);
//   console.table(byComment);

//   // Caso 12: combinación de 3 filtros de distinto tipo (directo + 2 saltos)
//   const triple = await searchBooks({
//     lang_code: "epub",
//     agents: "leo",
//     discussions: "Regenta",
//   });

//   for (const book of booksWithDiscussions) {
//     console.log(book.title);

//     for (const discussion of book.discussions) {
//       console.log(
//         `   • ${discussion.title} (${discussion.user?.username ?? "Unknown"})`,
//       );
//     }

//     console.log();
//   }

//   //
//   // ESTADÍSTICAS
//   //

//   console.log("\nResumen\n");

//   const booksSummary = await db.query.books.findMany({
//     with: {
//       agents: true,
//       genres: true,
//       favourites: true,
//       discussions: true,
//     },
//   });

//   for (const book of booksSummary) {
//     console.log(book.title);

//     console.log(`   Autores: ${book.agents.length}`);
//     console.log(`   Géneros: ${book.genres.length}`);
//     console.log(`   Favoritos: ${book.favourites.length}`);
//     console.log(`   Discusiones: ${book.discussions.length}`);
//     console.log();
//   }

//   console.log("✔ TEST BOOKS FINALIZADO\n");
//   console.log(`\nCombinado triple (lang_code + agente + discusión): ${triple.length} resultados`);
//   console.table(triple);

//   // Caso 13: sin coincidencias esperado
//   const noMatch = await searchBooks({ title: "xxxxxxxxxxxxxxxx" });
//   console.log(`\nSin coincidencias esperado: ${noMatch.length} resultados (debería ser 0)`);

//   // Caso 14: paginación - página 2, tamaño 1, para comprobar que offset funciona
//   const page2 = await searchBooks({}, { page: 2, pageSize: 1 }, { by: "id", dir: "asc" });
//   console.log(`\nPágina 2 (tamaño 1, orden asc por id): ${page2.length} resultado(s)`);
//   console.table(page2);

//   // Caso 15: campo de filtro inexistente -> debe lanzar error (buildConditions lo valida)
//   try {
//     await searchBooks({ campo_que_no_existe: "valor" });
//     console.error("Se esperaba un error por campo desconocido, pero no se lanzó ninguno.");
//   } catch (error) {
//     console.log(`\n✔ Campo desconocido correctamente rechazado: ${(error as Error).message}`);
//   }
// */
//   console.log("\n✔ TEST BOOKS FINALIZADO\n");
// }



// export async function testComments() {
//   console.log("\n==========================================");
//   console.log("      TEST COMMENTS");
//   console.log("==========================================");

//   // ==========================================
//   // Comentarios de cada discusión
//   // ==========================================

//   const discussions = await db.query.discussions.findMany({
//     with: {
//       comments: {
//         with: {
//           user: true,
//           children: true,
//         },
//       },
//     },
//   });

//   console.log("\nDISCUSIONES Y COMENTARIOS\n");

//   for (const discussion of discussions) {
//     console.log(`📖 ${discussion.title}`);

//     for (const comment of discussion.comments) {
//       console.log(`   ${comment.user?.name ?? "Unknown"}: ${comment.content}`);

//       console.log(`      Respuestas: ${comment.children.length}`);
//     }

//     console.log();
//   }

//   // ==========================================
//   // Árbol completo de comentarios
//   // ==========================================

//   const comments = await db.query.comments.findMany({
//     with: {
//       user: true,
//       children: {
//         with: {
//           user: true,
//           children: {
//             with: {
//               user: true,
//             },
//           },
//         },
//       },
//     },
//   });

//   console.log("\nÁRBOL DE COMENTARIOS\n");

//   for (const comment of comments) {
//     if (comment.parentId !== null) continue;

//     console.log(`${comment.user?.name ?? "Unknown"}: ${comment.content}`);

//     for (const child of comment.children) {
//       console.log(`   ↳ ${child.user?.name ?? "Unknown"}: ${child.content}`);

//       for (const child2 of child.children) {
//         console.log(
//           `      ↳ ${child2.user?.name ?? "Unknown"}: ${child2.content}`,
//         );
//       }
//     }

//     console.log();
//   }

//   // ==========================================
//   // Estadísticas
//   // ==========================================

//   console.log("ESTADÍSTICAS\n");

//   console.log(`Comentarios totales: ${comments.length}`);

//   const rootComments = comments.filter((c) => c.parentId === null);

//   console.log(`Comentarios raíz: ${rootComments.length}`);

//   console.log(`Respuestas: ${comments.length - rootComments.length}`);

//   console.log("\n✓ Test de comentarios finalizado.\n");
// }

// export async function testDiscussions() {
//   console.log("\n==========================================");
//   console.log("      TEST DISCUSSIONS");
//   console.log("==========================================");

//   //--------------------------------------------------
//   // Discusiones con toda su información
//   //--------------------------------------------------

//   const discussions = await db.query.discussions.findMany({
//     with: {
//       user: true,
//       book: true,
//       comments: {
//         with: {
//           user: true,
//         },
//       },
//     },
//   });

//   console.log("\nDISCUSIONES\n");

//   for (const discussion of discussions) {
//     console.log(`Título : ${discussion.title}`);
//     console.log(`Libro  : ${discussion.book.title}`);
//     console.log(`Autor  : ${discussion.user?.name ?? "Unknown"}`);
//     console.log(`Comentarios: ${discussion.comments.length}`);

//     console.log();
//   }

//   //--------------------------------------------------
//   // Mostrar comentarios de cada discusión
//   //--------------------------------------------------

//   console.log("\nCOMENTARIOS POR DISCUSIÓN\n");

//   for (const discussion of discussions) {
//     console.log(`📖 ${discussion.title}`);

//     if (discussion.comments.length === 0) {
//       console.log("   (Sin comentarios)");
//       console.log();
//       continue;
//     }

//     for (const comment of discussion.comments) {
//       console.log(`   ${comment.user?.name ?? "Unknown"}: ${comment.content}`);
//     }

//     console.log();
//   }

//   //--------------------------------------------------
//   // Estadísticas
//   //--------------------------------------------------

//   console.log("ESTADÍSTICAS\n");

//   console.log(`Discusiones totales: ${discussions.length}`);

//   const totalComments = discussions.reduce(
//     (sum, d) => sum + d.comments.length,
//     0,
//   );

//   console.log(`Comentarios totales: ${totalComments}`);

//   const average =
//     discussions.length === 0 ? 0 : totalComments / discussions.length;

//   console.log(`Media comentarios/discusión: ${average.toFixed(2)}`);

//   console.log("\n✓ Test de discusiones finalizado.\n");
// }

// export async function testDomains() {
//   console.log("\n==========================================");
//   console.log("      TEST DOMAINS");
//   console.log("==========================================");

//   // ==========================================
//   // Dominios con sus géneros y libros
//   // ==========================================

//   const domains = await db.query.domains.findMany({
//     with: {
//       genres: true,
//       books: true,
//     },
//   });

//   console.log("\nDOMINIOS\n");

//   for (const domain of domains) {
//     console.log(`${domain.name}`);

//     console.log(`   Géneros: ${domain.genres.length}`);

//     console.log(`   Libros: ${domain.books.length}`);

//     console.log();
//   }

//   // ==========================================
//   // Jerarquía Domain -> Genre -> Book
//   // ==========================================

//   console.log("\nJERARQUÍA DOMAIN -> GENRE -> BOOK\n");

//   for (const domain of domains) {
//     console.log(`${domain.name}`);

//     for (const genre of domain.genres) {
//       console.log(`   ${genre.name}`);
//     }

//     for (const book of domain.books) {
//       console.log(`   ${book.title}`);
//     }

//     console.log();
//   }

//   // ==========================================
//   // Estadísticas
//   // ==========================================

//   console.log("ESTADÍSTICAS\n");

//   console.log(`Dominios totales: ${domains.length}`);

//   const totalGenres = domains.reduce(
//     (acc, domain) => acc + domain.genres.length,
//     0,
//   );

//   const totalBooks = domains.reduce(
//     (acc, domain) => acc + domain.books.length,
//     0,
//   );

//   console.log(`Géneros totales: ${totalGenres}`);

//   console.log(`Libros totales: ${totalBooks}`);

//   console.log("\n✓ Test de dominios finalizado.\n");
// }

// export async function testTopics() {
//   console.log("\n==========================================");
//   console.log("      TEST TOPICS");
//   console.log("==========================================");

//   // ==========================================
//   // Árbol completo de topics
//   // ==========================================

//   const topics = await db.query.topics.findMany({
//     with: {
//       children: {
//         with: {
//           children: {
//             with: {
//               children: true,
//             },
//           },
//         },
//       },
//       books: {
//         with: {
//           book: true,
//         },
//       },
//     },
//   });

//   console.log("\nÁRBOL DE TOPICS\n");

//   for (const topic of topics) {
//     if (topic.parentId !== null) continue;

//     console.log(` ${topic.name}`);

//     for (const child of topic.children) {
//       console.log(`   ↳ ${child.name}`);

//       for (const child2 of child.children) {
//         console.log(`      ↳ ${child2.name}`);

//         for (const child3 of child2.children) {
//           console.log(`         ↳ ${child3.name}`);
//         }
//       }
//     }

//     console.log();
//   }

//   // ==========================================
//   // Topics y sus libros asociados
//   // ==========================================

//   console.log("\nTOPICS Y LIBROS\n");

//   for (const topic of topics) {
//     console.log(` ${topic.name}`);

//     for (const relation of topic.books) {
//       console.log(`    ${relation.book.title}`);
//     }

//     console.log();
//   }

//   // ==========================================
//   // Estadísticas
//   // ==========================================

//   console.log("ESTADÍSTICAS\n");

//   console.log(`Topics totales: ${topics.length}`);

//   const rootTopics = topics.filter((t) => t.parentId === null);

//   console.log(`Topics raíz: ${rootTopics.length}`);

//   console.log(`Subtopics: ${topics.length - rootTopics.length}`);

//   const totalBookRelations = topics.reduce(
//     (acc, topic) => acc + topic.books.length,
//     0,
//   );

//   console.log(`Relaciones topic-libro totales: ${totalBookRelations}`);

//   console.log("\n✓ Test de topics finalizado.\n");
// }


// export async function testUsers() {
//   console.log("\n==========================================");
//   console.log("      TEST USERS");
//   console.log("==========================================");

//   // ==========================================
//   // Usuarios con todas sus relaciones
//   // ==========================================

//   const users = await db.query.users.findMany({
//     with: {
//       agent: true,
//       favourites: {
//         with: {
//           book: true,
//         },
//       },
//       discussions: true,
//       comments: true,
//     },
//   });

//   console.log("\nUSUARIOS\n");

//   for (const user of users) {
//     console.log(` ${user.name} (${user.fullName})`);

//     console.log(`   Agente: ${user.agent ? "sí" : "no"}`);

//     console.log(`   Favoritos: ${user.favourites.length}`);

//     console.log(`   Discusiones: ${user.discussions.length}`);

//     console.log(`   Comentarios: ${user.comments.length}`);

//     console.log();
//   }

//   // ==========================================
//   // Favoritos de cada usuario
//   // ==========================================

//   console.log("\nFAVORITOS POR USUARIO\n");

//   for (const user of users) {
//     console.log(`👤 ${user.name}`);

//     for (const favourite of user.favourites) {
//       console.log(`    ${favourite.book.title}`);
//     }

//     console.log();
//   }

//   // ==========================================
//   // Discusiones de cada usuario
//   // ==========================================

//   console.log("\nDISCUSIONES POR USUARIO\n");

//   for (const user of users) {
//     console.log(` ${user.name}`);

//     for (const discussion of user.discussions) {
//       console.log(`    ${discussion.title}`);
//     }

//     console.log();
//   }

//   // ==========================================
//   // Estadísticas
//   // ==========================================

//   console.log("ESTADÍSTICAS\n");

//   console.log(`Usuarios totales: ${users.length}`);

//   const usersWithAgent = users.filter((u) => u.agent !== null);

//   console.log(`Usuarios con agente: ${usersWithAgent.length}`);

//   const totalFavourites = users.reduce(
//     (acc, user) => acc + user.favourites.length,
//     0,
//   );

//   console.log(`Favoritos totales: ${totalFavourites}`);

//   const totalDiscussions = users.reduce(
//     (acc, user) => acc + user.discussions.length,
//     0,
//   );

//   console.log(`Discusiones totales: ${totalDiscussions}`);

//   const totalComments = users.reduce(
//     (acc, user) => acc + user.comments.length,
//     0,
//   );

//   console.log(`Comentarios totales: ${totalComments}`);

//   console.log("\n✓ Test de usuarios finalizado.\n");
// }

