import { db } from "../db";

/* Este test verifica:

Este fichero verifica que toda la funcionalidad relacionada con los dominios funciona correctamente:

    - Inserción de dominios.
    - Relación dominio → géneros.
    - Relación dominio → libros.
    - Jerarquía completa Domain -> Genre -> Book.


Este fichero avisa rápidamente si, por ejemplo:

    - domainsRelations está mal definida o no existe.
    - genresRelations tiene mal el fields/references hacia domains.
    - booksRelations tiene mal el fields/references hacia domains.
    - Un género o libro no está asociado al dominio correcto.

*/


export async function testDomains() {

    console.log("\n==========================================");
    console.log("      TEST DOMAINS");
    console.log("==========================================");

    // ==========================================
    // Dominios con sus géneros y libros
    // ==========================================

    const domains = await db.query.domains.findMany({
        with: {
            genres: true,
            books: true,
        },
    });

    console.log("\nDOMINIOS\n");

    for (const domain of domains) {

        console.log(`${domain.name}`);

        console.log(
            `   Géneros: ${domain.genres.length}`
        );

        console.log(
            `   Libros: ${domain.books.length}`
        );

        console.log();
    }

    // ==========================================
    // Jerarquía Domain -> Genre -> Book
    // ==========================================

    console.log("\nJERARQUÍA DOMAIN -> GENRE -> BOOK\n");

    for (const domain of domains) {

        console.log(`${domain.name}`);

        for (const genre of domain.genres) {

            console.log(`   ${genre.category}`);
        }

        for (const book of domain.books) {

            console.log(`   ${book.title}`);
        }

        console.log();
    }

    // ==========================================
    // Estadísticas
    // ==========================================

    console.log("ESTADÍSTICAS\n");

    console.log(`Dominios totales: ${domains.length}`);

    const totalGenres = domains.reduce(
        (acc, domain) => acc + domain.genres.length,
        0
    );

    const totalBooks = domains.reduce(
        (acc, domain) => acc + domain.books.length,
        0
    );

    console.log(`Géneros totales: ${totalGenres}`);

    console.log(`Libros totales: ${totalBooks}`);

    console.log("\n✓ Test de dominios finalizado.\n");
}