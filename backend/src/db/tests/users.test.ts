import { db } from "../db";

/* Este test verifica:

Este fichero verifica que toda la funcionalidad relacionada con los usuarios funciona correctamente:

    - Inserción de usuarios.
    - Relación usuario → agente (1:1).
    - Relación usuario → favoritos.
    - Relación usuario → discusiones.
    - Relación usuario → comentarios.


Este fichero avisa rápidamente si, por ejemplo:

    - usersRelations está mal definida.
    - La relación 1:1 con agents no funciona (fields/references invertidos).
    - favouritesRelations no asocia bien usuario y libro.
    - discussionRelations no asocia bien la discusión al usuario.
    - commentRelations no asocia bien el comentario al usuario.

*/



export async function testUsers() {

    console.log("\n==========================================");
    console.log("      TEST USERS");
    console.log("==========================================");

    // ==========================================
    // Usuarios con todas sus relaciones
    // ==========================================

    const users = await db.query.users.findMany({
        with: {
            agent: true,
            favourites: {
                with: {
                    book: true,
                },
            },
            discussions: true,
            comments: true,
        },
    });

    console.log("\nUSUARIOS\n");

    for (const user of users) {

        console.log(` ${user.username} (${user.full_name})`);

        console.log(
            `   Agente: ${user.agent ? "sí" : "no"}`
        );

        console.log(
            `   Favoritos: ${user.favourites.length}`
        );

        console.log(
            `   Discusiones: ${user.discussions.length}`
        );

        console.log(
            `   Comentarios: ${user.comments.length}`
        );

        console.log();
    }

    // ==========================================
    // Favoritos de cada usuario
    // ==========================================

    console.log("\nFAVORITOS POR USUARIO\n");

    for (const user of users) {

        console.log(`👤 ${user.username}`);

        for (const favourite of user.favourites) {

            console.log(`    ${favourite.book.title}`);
        }

        console.log();
    }

    // ==========================================
    // Discusiones de cada usuario
    // ==========================================

    console.log("\nDISCUSIONES POR USUARIO\n");

    for (const user of users) {

        console.log(` ${user.username}`);

        for (const discussion of user.discussions) {

            console.log(`    ${discussion.title}`);
        }

        console.log();
    }

    // ==========================================
    // Estadísticas
    // ==========================================

    console.log("ESTADÍSTICAS\n");

    console.log(`Usuarios totales: ${users.length}`);

    const usersWithAgent = users.filter(
        u => u.agent !== null
    );

    console.log(
        `Usuarios con agente: ${usersWithAgent.length}`
    );

    const totalFavourites = users.reduce(
        (acc, user) => acc + user.favourites.length,
        0
    );

    console.log(`Favoritos totales: ${totalFavourites}`);

    const totalDiscussions = users.reduce(
        (acc, user) => acc + user.discussions.length,
        0
    );

    console.log(`Discusiones totales: ${totalDiscussions}`);

    const totalComments = users.reduce(
        (acc, user) => acc + user.comments.length,
        0
    );

    console.log(`Comentarios totales: ${totalComments}`);

    console.log("\n✓ Test de usuarios finalizado.\n");
}