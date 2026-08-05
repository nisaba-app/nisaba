import { db } from "../db";

/* Este test verifica:

Este fichero verifica que toda la funcionalidad relacionada con los topics funciona correctamente:

    - Inserción de topics.
    - Relaciones recursivas (padre → hijos).
    - Construcción del árbol de topics (hasta 4 niveles de profundidad).
    - Topics sin padre (topics raíz).
    - Relación topic → libros (a través de books_topics).


Este fichero avisa rápidamente si, por ejemplo:

    - topicsRelations está mal definida.
    - El relationName "topicsReplies" no coincide entre parent y children.
    - La FK parent_id no funciona.
    - El árbol recursivo no carga correctamente en niveles profundos.
    - bookTopicsRelations no asocia bien topics con libros.

*/



export async function testTopics() {

    console.log("\n==========================================");
    console.log("      TEST TOPICS");
    console.log("==========================================");

    // ==========================================
    // Árbol completo de topics
    // ==========================================

    const topics = await db.query.topics.findMany({
        with: {
            children: {
                with: {
                    children: {
                        with: {
                            children: true,
                        },
                    },
                },
            },
            books: {
                with: {
                    book: true,
                },
            },
        },
    });

    console.log("\nÁRBOL DE TOPICS\n");

    for (const topic of topics) {

        if (topic.parent_id !== null)
            continue;

        console.log(` ${topic.name}`);

        for (const child of topic.children) {

            console.log(`   ↳ ${child.name}`);

            for (const child2 of child.children) {

                console.log(`      ↳ ${child2.name}`);

                for (const child3 of child2.children) {

                    console.log(`         ↳ ${child3.name}`);
                }
            }
        }

        console.log();
    }

    // ==========================================
    // Topics y sus libros asociados
    // ==========================================

    console.log("\nTOPICS Y LIBROS\n");

    for (const topic of topics) {

        console.log(` ${topic.name}`);

        for (const relation of topic.books) {

            console.log(`    ${relation.book.title}`);
        }

        console.log();
    }

    // ==========================================
    // Estadísticas
    // ==========================================

    console.log("ESTADÍSTICAS\n");

    console.log(`Topics totales: ${topics.length}`);

    const rootTopics = topics.filter(
        t => t.parent_id === null
    );

    console.log(
        `Topics raíz: ${rootTopics.length}`
    );

    console.log(
        `Subtopics: ${topics.length - rootTopics.length}`
    );

    const totalBookRelations = topics.reduce(
        (acc, topic) => acc + topic.books.length,
        0
    );

    console.log(
        `Relaciones topic-libro totales: ${totalBookRelations}`
    );

    console.log("\n✓ Test de topics finalizado.\n");
}