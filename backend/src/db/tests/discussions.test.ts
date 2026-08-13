import { db } from "../db";


/* Este test verifica:

    - La tabla agents.
    - La relación agents → users (1:1).
    - La relación agents → books_contributions (1:N).
    - La relación books_contributions → books.
    - Que los created_at existen.
    - Que los updated_at existen.
    - Que el seed ha creado correctamente los autores.
    - Que los roles de contribución (Author, Illustrator, Translator, etc.) se recuperan correctamente.

Este test descubriría rápidamente errores como:

    - Una discusión sin usuario.
    - Una discusión sin libro.
    - Relaciones discussionRelations incorrectas.
    - Relaciones commentRelations incorrectas.
    - Comentarios asociados a una discusión equivocada.
    - foreign keys mal definidas.
    - many() u one() mal configurados.


*/

export async function testDiscussions() {

    console.log("\n==========================================");
    console.log("      TEST DISCUSSIONS");
    console.log("==========================================");

    //--------------------------------------------------
    // Discusiones con toda su información
    //--------------------------------------------------

    const discussions = await db.query.discussion.findMany({
        with: {
            user: true,
            book: true,
            comments: {
                with: {
                    user: true,
                },
            },
        },
    });

    console.log("\nDISCUSIONES\n");

    for (const discussion of discussions) {

        console.log(`Título : ${discussion.title}`);
        console.log(`Libro  : ${discussion.book.title}`);
        console.log(`Autor  : ${discussion.user.username}`);
        console.log(`Comentarios: ${discussion.comments.length}`);

        console.log();
    }

    //--------------------------------------------------
    // Mostrar comentarios de cada discusión
    //--------------------------------------------------

    console.log("\nCOMENTARIOS POR DISCUSIÓN\n");

    for (const discussion of discussions) {

        console.log(`📖 ${discussion.title}`);

        if (discussion.comments.length === 0) {
            console.log("   (Sin comentarios)");
            console.log();
            continue;
        }

        for (const comment of discussion.comments) {

            console.log(
                `   ${comment.user.username}: ${comment.content}`
            );
        }

        console.log();
    }

    //--------------------------------------------------
    // Estadísticas
    //--------------------------------------------------

    console.log("ESTADÍSTICAS\n");

    console.log(`Discusiones totales: ${discussions.length}`);

    const totalComments =
        discussions.reduce(
            (sum, discussion) => sum + discussion.comments.length,
            0,
        );

    console.log(`Comentarios totales: ${totalComments}`);

    const average =
        discussions.length === 0
            ? 0
            : totalComments / discussions.length;

    console.log(
        `Media comentarios/discusión: ${average.toFixed(2)}`
    );

    console.log("\n✓ Test de discusiones finalizado.\n");
}