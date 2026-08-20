import { db } from "../../database/db";
import { agents } from "../../database/schema";
import { searchAgents } from "../../database/queries/agent.queries";
import { eq } from "drizzle-orm";



export async function testAgents() {
  console.log("\n========================================");
  console.log("             TEST AGENTS");
  console.log("========================================");


  // Caso 1: sin filtros -> todos los agentes
  const allAgents = await searchAgents({});
  console.log(`\nSin filtros: ${allAgents.length} resultados`);
  console.table(allAgents);

  // Caso 2: por nombre parcial
  const byName = await searchAgents({ name: "leopoldo" });
  console.log(`\nPor nombre "leopoldo": ${byName.length} resultados`);
  console.table(byName);

  // Caso 3: por el título de un libro relacionado (salto)
  const byBook = await searchAgents({ books_name: "regenta" });
  console.log(`\nAgentes relacionados con libro "regenta": ${byBook.length} resultados`);
  console.table(byBook);

  console.log("\n✔ TEST AGENTS FINALIZADO\n");

  // Caso 4: por el género de un libro relacionado (salto)
  const byGenre = await searchAgents({ genres: "Drama", name: "leopoldo", books_name: "hijo" });
  console.log(`\nAgentes relacionados el género "Drama": ${byGenre.length} resultados`);
  console.table(byGenre);

  console.log("\n✔ TEST AGENTS FINALIZADO\n");

}