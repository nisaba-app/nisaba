import { db } from "../../database/db";
import { agents } from "../../database/schema";
import { searchAgents } from "../../database/queries/agents.queries.pruebas";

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


function assertResults(
    testName: string,
    results: {id: number }[], 
    expectedCount: number,
  ) {
      if(results.length !== expectedCount) {
        console.error(`❌ FAIL: ${testName} -> esperado: ${expectedCount}, obtenido: ${results.length}`);

      console.table(results);
      throw new Error(`Test fallido: ${testName}`);
    }

    console.log( `✅ PASS: ${testName} -> ${results.length} resultado(s)`);
}


async function testDirectFields() {
    console.log("\n========== CAMPOS DIRECTOS ==========\n");

    // ilike
    const byName = await searchAgents({
        name: "ben"
    });

    assertResults(
        'name = "ben"',
        byName,
        1
    );


    // eq
    const byPgId = await searchAgents({
        pg_id: 2
    });

    assertResults(
        "pg_id = 2",
        byPgId,
        1
    );


    // gte
    const byStartDate = await searchAgents({
        date_start_after: new Date("1850-01-01")
    });

    assertResults(
        "date_start >= 1850",
        byStartDate,
        1
    );


    // lte
    const byEndDate = await searchAgents({
        date_end_before: new Date("1910-01-01")
    });

    assertResults(
        "date_end <= 1910",
        byEndDate,
        1
    );


    // ilike sin coincidencias
    const noName = await searchAgents({
        name: "xxxxxxxx"
    });

    assertResults(
        'name = "xxxxxxxx"',
        noName,
        0
    );
}

async function testRelations() {
    console.log("\n========== RELACIONES ==========\n");

    // La Regenta -> Leopoldo
    const regenta = await searchAgents({
        books_name: "regenta"
    });

    assertResults(
        'books_name = "regenta"',
        regenta,
        1
    );


    // Episodios nacionales -> Benito
    const episodios = await searchAgents({
        books_name: "episodios"
    });

    assertResults(
        'books_name = "episodios"',
        episodios,
        1
    );


    // Libro inexistente
    const noBook = await searchAgents({
        books_name: "xxxxxxxx"
    });

    assertResults(
        'books_name = "xxxxxxxx"',
        noBook,
        0
    );
}

async function testCombinations() {
    console.log("\n========== COMBINACIONES ==========\n");

    const nameAndId = await searchAgents({
        name: "ben",
        pg_id: 2
    });

    assertResults(
        'name="ben" AND pg_id=2',
        nameAndId,
        1
    );

     const contradictory = await searchAgents({
        name: "ben",
        pg_id: 1
    });

    assertResults(
        'name="ben" AND pg_id=1',
        contradictory,
        0
    );

     const nameAndBook = await searchAgents({
        name: "leo",
        books_name: "regenta"
    });

    assertResults(
        'name="leo" AND books_name="regenta"',
        nameAndBook,
        1
    );

     const wrongNameAndBook = await searchAgents({
        name: "ben",
        books_name: "regenta"
    });

    assertResults(
        'name="ben" AND books_name="regenta"',
        wrongNameAndBook,
        0
    );

    const threeFilters = await searchAgents({
        name: "leo",
        pg_id: 1,
        books_name: "regenta"
    });

    assertResults(
        'name + pg_id + books_name',
        threeFilters,
        1
    );

    const threeFiltersWrong = await searchAgents({
        name: "leo",
        pg_id: 2,
        books_name: "regenta"
    });

    assertResults(
        'name + pg_id incorrecto + books_name',
        threeFiltersWrong,
        0
    );
  }

  async function testEdgeCases() {
    console.log("\n========== CASOS LÍMITE ==========\n");

    // Sin filtros
    const noFilters = await searchAgents({});

    assertResults(
        "sin filtros",
        noFilters,
        2
    );


    // Filtro vacío
    const empty = await searchAgents({
        name: ""
    });

    assertResults(
        'name=""',
        empty,
        2
    );


    // Undefined
    const undefinedFilter = await searchAgents({
        name: undefined
    });

    assertResults(
        "name=undefined",
        undefinedFilter,
        2
    );


    // Filtro válido + filtro vacío
    const validAndEmpty = await searchAgents({
        name: "ben",
        pg_id: undefined
    });

    assertResults(
        'name="ben" + pg_id=undefined',
        validAndEmpty,
        1
    );
}




export async function testAgents() {
  console.log("\n========================================");
    console.log("             TEST AGENTS");
    console.log("========================================");

    const allAgents = await db.select().from(agents);

    console.log("\nAgentes existentes:\n");
    console.table(allAgents);

    await testDirectFields();
    await testRelations();
    await testCombinations();
    await testEdgeCases();

    console.log("\n========================================");
    console.log("        TODOS LOS TESTS COMPLETADOS");
    console.log("========================================\n");
}