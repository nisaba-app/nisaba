import { searchAgents } from "../../database/queries/agent.queries";

export async function testAgents() {
  console.log("\n========================================");
  console.log("             TEST AGENTS");
  console.log("========================================");

  /*
  // Caso 1: sin filtros -> todos los agentes
  const allAgents = await searchAgents({});
  console.log(`\nSin filtros: ${allAgents.length} resultados`);
  console.table(allAgents);

  // Caso 2: por nombre parcial
  const byName = await searchAgents({ name: "leopoldo" });
  console.log(`\nPor nombre "leopoldo": ${byName.length} resultados`);
  console.table(byName);

  // Caso 3: por el título de un libro relacionado (salto)
  const byBook = await searchAgents({ booksTitle: "regenta" });
  console.log(`\nAgentes relacionados con libro "regenta": ${byBook.length} resultados`);
  console.table(byBook);

  console.log("\n✔ TEST AGENTS FINALIZADO\n");*/

  // Caso 4: por el género de un libro relacionado (salto)
  const byALot = await searchAgents(
    {
      domain: "fiction",
      genres: "poetry",
      topic: "England",
      dateStartBefore: 1863,
      dateEndAfter: 1850,
    },
    { page: 1, pageSize: 100 },
    { by: "deathDate", dir: "asc" },
  );
  console.log(
    `\nAgentes relacionados el género "Drama": ${byALot.length} resultados`,
  );
  console.table(byALot);

  console.log("\n✔ TEST AGENTS FINALIZADO\n");
}
