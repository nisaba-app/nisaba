import { db } from "../../database/db";
import { agents } from "../../database/schema";
import { eq } from "drizzle-orm";

/* Este test verifica:

- La tabla agents.
- La relación agents → users (1:1).
- La relación agents → books_contributions (1:N).
- La relación books_contributions → books.
- Que los created_at existen.
- Que los updated_at existen.
- Que el seed ha creado correctamente los autores.
- Que los roles de contribución (Author, Illustrator, Translator, etc.) se recuperan correctamente.

*/

export async function testAgents() {
  console.log("\n========================================");
  console.log("             TEST AGENTS");
  console.log("========================================");

  //
  // TABLA
  //

  const allAgents = await db.select().from(agents);

  console.log("\nTodos los agentes\n");
  console.table(allAgents);

  console.log(`Total: ${allAgents.length}\n`);

  //
  // BÚSQUEDA
  //

  const leopoldo = await db.query.agents.findFirst({
    where: eq(agents.name, "Leopoldo Alas Clarín"),
  });

  if (!leopoldo) {
    console.error("❌ No se encontró el agente.");
    return;
  }

  console.log("✔ Agente encontrado\n");

  console.log(leopoldo);

  //
  // CAMPOS IMPORTANTES
  //

  console.log("\nDatos importantes\n");

  console.log(`ID: ${leopoldo.id}`);
  console.log(`Nombre: ${leopoldo.name}`);
  console.log(`Alias: ${leopoldo.aliases}`);
  console.log(`Project Gutenberg: ${leopoldo.pg_id}`);
  console.log(`Fecha nacimiento: ${leopoldo.birth_date}`);
  console.log(`Fecha defunción: ${leopoldo.death_date}`);
  console.log(`Creado: ${leopoldo.created_at}`);
  console.log(`Actualizado: ${leopoldo.updated_at}`);

  //
  // RELACIÓN USER
  //

  console.log("\nUsuario asociado\n");

  const agentsWithUsers = await db.query.agents.findMany({
    with: {
      user: true,
    },
  });

  for (const agent of agentsWithUsers) {
    console.log(agent.name);

    if (agent.user) {
      console.log(`   Usuario: ${agent.user.username}`);
      console.log(`   Email: ${agent.user.email}`);
    }

    console.log();
  }

  //
  // RELACIÓN BOOKS
  //

  console.log("\nLibros escritos\n");

  const agentsWithBooks = await db.query.agents.findMany({
    with: {
      books: {
        with: {
          book: true,
        },
      },
    },
  });

  for (const agent of agentsWithBooks) {
    console.log(agent.name);

    if (agent.books.length === 0) {
      console.log("   (Sin libros)");
      continue;
    }

    for (const contribution of agent.books) {
      console.log(`   • ${contribution.book.title}`);
      console.log(`      Rol: ${contribution.role}`);
    }

    console.log();
  }

  //
  // ESTADÍSTICAS
  //

  console.log("\nResumen\n");

  for (const agent of agentsWithBooks) {
    console.log(`${agent.name}: ${agent.books.length} libro(s)`);
  }

  console.log("\n✔ TEST AGENTS FINALIZADO\n");
}
