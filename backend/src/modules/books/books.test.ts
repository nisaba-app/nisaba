import { searchBooks } from "../../database/queries/book.queries";

export async function testBooks() {
  console.log("\n========================================");
  console.log("             TEST BOOKS");
  console.log("========================================");

  // Caso 1: sin filtros, con paginación y orden descendente
  const allBooks = await searchBooks(
    {},
    { page: 1, pageSize: 20 },
    { by: "id", dir: "desc" },
  );
  console.log(
    `\nSin filtros (página 1, 2 por página, orden desc): ${allBooks.length} resultados`,
  );
  console.log(allBooks);

  // Caso 2: por título parcial
  const byTitle = await searchBooks(
    { title: "Divine", langCode: "en" },
    {},
    { by: "pg_download_count", dir: "desc" },
  );
  console.log(`\nPor descargas en pg": ${byTitle.length} resultados`);
  console.log(byTitle);

  // Caso 3: por el agente (salto)
  const byAgent = await searchBooks({ agents: "Shake" });
  console.log(
    `\nLibros relacionados con el agente "shake": ${byAgent.length} resultados`,
  );
  console.log(byAgent);

  // Caso 4: amalgama de parámetros.
  const byEverything = await searchBooks({ domain: "fiction", genres: "" });
  console.log(
    `\nLibros relacionados con el agente "shake": ${byEverything.length} resultados`,
  );
  console.log(byEverything);

  /*
  // Caso 4: por el género (salto)
  const byGenre = await searchBooks({ genres: "Drama" });
  console.log(`\nLibros relacionados con el género "Drama": ${byGenre.length} resultados`);
  console.table(byGenre);

  // Caso 5: combinando varios filtros directos a la vez
  const combinedDirect = await searchBooks({
    lang_code: "epub",
    view_count_min: 0,
  });
  console.log(
    `\nCombinado (lang_code + view_count_min): ${combinedDirect.length} resultados`,
  );
  console.table(combinedDirect);

  // Caso 6: combinando un filtro directo con un salto (agente + género)
  const combinedRelations = await searchBooks({
    agents: "leo",
    genres: "Drama",
  });
  console.log(
    `\nCombinado (agente "leo" + género "Drama"): ${combinedRelations.length} resultados`,
  );
  console.table(combinedRelations);

  // Caso 7: rango de fechas de publicación
  const byDateRange = await searchBooks({
    issued_date_after: new Date("1800-01-01"),
    issued_date_before: new Date("2000-01-01"),
  });
  console.log(`\nPublicados entre 1800-2000: ${byDateRange.length} resultados`);
  console.table(byDateRange);

  // Caso 8: array (alternative_titles) - ajusta el valor a uno real de tu seed si lo usas
  const byAltTitle = await searchBooks({ alternative_titles: "algún título alternativo real" });
  console.log(`\nPor título alternativo: ${byAltTitle.length} resultados`);
  console.table(byAltTitle);

  // Caso 9: por formato (salto, operador eq)
  const byFormat = await searchBooks({ formats: "application/epub+zip" }); // ajusta al mime_type real de tu seed
  console.log(`\nPor formato: ${byFormat.length} resultados`);
  console.table(byFormat);

  // Caso 10: por discusión (salto)
  const byDiscussion = await searchBooks({ discussions: "Regenta" });
  console.log(`\nLibros con discusiones sobre "Regenta": ${byDiscussion.length} resultados`);
  console.table(byDiscussion);

  // Caso 11: por comentario (2 saltos: discussion -> comments)
  const byComment = await searchBooks({ comments: "acuerdo" });
  console.log(`\nLibros con comentarios que contienen "acuerdo": ${byComment.length} resultados`);
  console.table(byComment);

  // Caso 12: combinación de 3 filtros de distinto tipo (directo + 2 saltos)
  const triple = await searchBooks({
    lang_code: "epub",
    agents: "leo",
    discussions: "Regenta",
  });

  for (const book of booksWithDiscussions) {
    console.log(book.title);

    for (const discussion of book.discussions) {
      console.log(
        `   • ${discussion.title} (${discussion.user?.username ?? "Unknown"})`,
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
  console.log(`\nCombinado triple (lang_code + agente + discusión): ${triple.length} resultados`);
  console.table(triple);

  // Caso 13: sin coincidencias esperado
  const noMatch = await searchBooks({ title: "xxxxxxxxxxxxxxxx" });
  console.log(`\nSin coincidencias esperado: ${noMatch.length} resultados (debería ser 0)`);

  // Caso 14: paginación - página 2, tamaño 1, para comprobar que offset funciona
  const page2 = await searchBooks({}, { page: 2, pageSize: 1 }, { by: "id", dir: "asc" });
  console.log(`\nPágina 2 (tamaño 1, orden asc por id): ${page2.length} resultado(s)`);
  console.table(page2);

  // Caso 15: campo de filtro inexistente -> debe lanzar error (buildConditions lo valida)
  try {
    await searchBooks({ campo_que_no_existe: "valor" });
    console.error("Se esperaba un error por campo desconocido, pero no se lanzó ninguno.");
  } catch (error) {
    console.log(`\n✔ Campo desconocido correctamente rechazado: ${(error as Error).message}`);
  }
*/
  console.log("\n✔ TEST BOOKS FINALIZADO\n");
}
