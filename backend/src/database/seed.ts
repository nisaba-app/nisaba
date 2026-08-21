import { db } from "./db.ts";
import { sql } from "drizzle-orm";
import {
  type agentInsert,
  type booksInsert,
  books,
  agents,
  booksContributions,
  type userInsert,
  users,
  genres,
  type genreInsert,
  type booksGenresInsert,
  booksGenres,
  type booksContributionsInsert,
  favourites,
  type domainsInsert,
  domains,
} from "../database/schema/index.ts";
import {
  type favouritesInsert,
  type commentInsert,
  type discussionInsert,
  comments,
  discussion,
} from "../database/schema";

export async function seed() {
  await db.execute(sql`
        TRUNCATE TABLE
            comments,
            discussions,
            favourites,
            books_contributions,
            books_genres,
            books_topics,
            agents,
            books,
            genres,
            topics,
            formats,
            domains,
            users
        RESTART IDENTITY CASCADE;
    `);

  /*************************************************************************/
  /*                  INSERCIÓN DEL USUARIO                                */
  /*************************************************************************/

  const Users: userInsert[] = [
    {
      id: "1",
      fullName: "Leopoldo Alas Clarín",
      name: "Leopoldo",
      email: "Leopoldo@gmail.com",
      emailVerified: true,
      role: "agent",
      createdAt: new Date("2015-01-01T00:00:00Z"),
      updatedAt: new Date("2025-01-01T00:00:00Z"),
    },
    {
      id: "2",
      fullName: "Benito Pérez Galdos",
      name: "Benito",
      email: "Benito@gmail.com",
      emailVerified: true,
      role: "agent",
      createdAt: new Date("2015-01-01T00:00:00Z"),
      updatedAt: new Date("2025-01-01T00:00:00Z"),
    },
  ];

  console.log("SEEDING WITH:", JSON.stringify(Users, null, 2));

  const [leopoldo, benito] = await db.insert(users).values(Users).returning();

  /*************************************************************************/
  /*                  INSERCIÓN DEL AGENTE                                 */
  /*************************************************************************/

  const Agents: agentInsert[] = [
    {
      name: "Leopoldo",
      bio: "Escritor generacion del 98",
      id: Number(leopoldo.id),
      pgId: 1,
      birthDate: 1852,
      deathDate: 1901,
      createdAt: new Date("2015-01-01T00:00:00Z"),
    },
    {
      name: "Benito",
      bio: "Escritor español",
      id: Number(benito.id),
      pgId: 2,
      birthDate: 1843,
      deathDate: 1920,
      createdAt: new Date("2015-01-01T00:00:00Z"),
    },
  ];
  const [agent_Leopoldo, agent_Benito] = await db
    .insert(agents)
    .values(Agents)
    .returning();

  /*************************************************************************/
  /*                  INSERCIÓN DE LOS DOMINIOS                            */
  /*************************************************************************/

  const Domains: domainsInsert[] = [
    {
      name: "Literatura",
    },
    {
      name: "Historia",
    },
    {
      name: "Ensayos",
    },
  ];

  const [literatura, historia, ensayos] = await db
    .insert(domains)
    .values(Domains)
    .returning();

  /*************************************************************************/
  /*                  INSERCIÓN DE LOS LIBROS                              */
  /*************************************************************************/
  const Books: booksInsert[] = [
    {
      title: "La Regenta",
      description:
        "Obra fundamental de la narrativa española, La Regenta constituye una novela de una modernidad deslumbrante y de lectura inagotable.",
      langCode: "epub",
      domainId: literatura.id,
      licenseStatement: "La Regenta",
    },
    {
      title: "Su único hijo",
      description:
        "En una triste y aburrida ciudad de provincias española, un hombre débil y sin fortuna, Bonifacio Reyes, vive sometido a la voluntad de su mujer, Emma, que lo tiraniza.",
      langCode: "epub",
      domainId: literatura.id,
      licenseStatement: "Su único hijo",
    },
    {
      title: "Episodios nacionales",
      description:
        "Las memorias de Gabriel Araceli, héroe de la Independencia, nos permiten zambullirnos en los primeros años del siglo XIX y presenciar desde la primera fila uno de los períodos más dramáticos y apasionantes de nuestra historia.",
      langCode: "epub",
      domainId: literatura.id,
      licenseStatement: "Episodios Nacionales",
    },
  ];
  const [regenta, hijo, episodios] = await db
    .insert(books)
    .values(Books)
    .returning();

  /*************************************************************************/
  /*                  INSERCIÓN DE LOS CONTRIBUYENTES                      */
  /*************************************************************************/

  const agentBooks: booksContributionsInsert[] = [
    {
      agentId: agent_Leopoldo.id,
      bookId: regenta.id,
      role: "libro",
    },
    {
      agentId: agent_Leopoldo.id,
      bookId: hijo.id,
      role: "libro",
    },
    {
      agentId: agent_Benito.id,
      bookId: episodios.id,
      role: "libro",
    },
  ];

  await db.insert(booksContributions).values(agentBooks);

  /*************************************************************************/
  /*                INSERCIÓN DE LOS TIPOS DE GÉNEROS                      */
  /*************************************************************************/

  const Genres: genreInsert[] = [
    {
      name: "Novela histórica",
      domainId: literatura.id,
    },
    {
      name: "Drama",
      domainId: literatura.id,
    },
  ];
  const [novela, drama] = await db.insert(genres).values(Genres).returning();

  /*************************************************************************/
  /*              INSERCIÓN DE LOS GÉNEROS EN LAS OBRAS                    */
  /*************************************************************************/

  const genresBook: booksGenresInsert[] = [
    {
      bookId: regenta.id,
      genreId: drama.id,
    },
    {
      bookId: hijo.id,
      genreId: drama.id,
    },
    {
      bookId: episodios.id,
      genreId: novela.id,
    },
  ];
  await db.insert(booksGenres).values(genresBook);

  /*************************************************************************/
  /*                  INSERCIÓN DE LOS FAVORITOS                           */
  /*************************************************************************/
  const Favourites: favouritesInsert[] = [
    {
      userId: leopoldo.id,
      bookId: regenta.id,
    },
    {
      userId: leopoldo.id,
      bookId: episodios.id,
    },
    {
      userId: benito.id,
      bookId: hijo.id,
    },
  ];

  await db.insert(favourites).values(Favourites);

  /*************************************************************************/
  /*                  INSERCIÓN DE DISCUSIONES                             */
  /*************************************************************************/
  const Discussions: discussionInsert[] = [
    {
      title: "¿Qué os ha parecido La Regenta?",
      id: Number(leopoldo.id),
      bookId: regenta.id,
    },
    {
      title: "Opiniones sobre Episodios Nacionales",
      id: Number(benito.id),
      bookId: episodios.id,
    },
  ];

  const [discRegenta, discEpisodios] = await db
    .insert(discussion)
    .values(Discussions)
    .returning();

  /*************************************************************************/
  /*                  INSERCIÓN DE COMENTARIOS                             */
  /*************************************************************************/

  const [comentario1, comentario2] = await db
    .insert(comments)
    .values([
      {
        discussionId: discRegenta.id,
        userId: leopoldo.id,
        parentId: null,
        content: "Me encanta el personaje de Ana Ozores.",
        createdAt: new Date("2015-01-01T00:00:00Z"),
      },
      {
        discussionId: discEpisodios.id,
        userId: benito.id,
        parentId: null,
        content: "Es una novela adelantada a su época",
        createdAt: new Date("2015-01-01T00:00:00Z"),
      },
    ])
    .returning();

  const [respuesta1] = await db
    .insert(comments)
    .values([
      {
        discussionId: discRegenta.id,
        userId: benito.id,
        parentId: comentario1.id,
        content: "Totalmente de acuerdo contigo.",
        createdAt: new Date("2015-01-01T00:00:00Z"),
      },
    ])
    .returning();

  await db.insert(comments).values([
    {
      discussionId: discRegenta.id,
      userId: leopoldo.id,
      parentId: respuesta1.id,
      content: "¡Me alegra que pensemos igual!",
      createdAt: new Date("2015-01-01T00:00:00Z"),
    },
  ]);
}
