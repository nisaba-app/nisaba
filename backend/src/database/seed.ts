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
      id: 1,
      full_name: "Leopoldo Alas Clarín",
      username: "Leopoldo",
      email: "Leopoldo@gmail.com",
      role: "agent",
      created_at: new Date("2015-01-01T00:00:00Z"),
      updated_at: new Date("2025-01-01T00:00:00Z"),
    },
    {
      id: 2,
      full_name: "Benito Pérez Galdos",
      username: "Benito",
      email: "Benito@gmail.com",
      role: "agent",
      created_at: new Date("2015-01-01T00:00:00Z"),
      updated_at: new Date("2025-01-01T00:00:00Z"),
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
      id: leopoldo.id,
      pg_id: 1,
      birth_date: "1852-04-25",
      death_date: "1901-06-13",
      created_at: new Date("2015-01-01T00:00:00Z"),
    },
    {
      name: "Benito",
      bio: "Escritor español",
      id: benito.id,
      pg_id: 2,
      birth_date: "1843-02-10",
      death_date: "1920-01-04",
      created_at: new Date("2015-01-01T00:00:00Z"),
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
      lang_code: "epub",
      domain_id: literatura.id,
      license_statement: "La Regenta",
    },
    {
      title: "Su único hijo",
      description:
        "En una triste y aburrida ciudad de provincias española, un hombre débil y sin fortuna, Bonifacio Reyes, vive sometido a la voluntad de su mujer, Emma, que lo tiraniza.",
      lang_code: "epub",
      domain_id: literatura.id,
      license_statement: "Su único hijo",
    },
    {
      title: "Episodios nacionales",
      description:
        "Las memorias de Gabriel Araceli, héroe de la Independencia, nos permiten zambullirnos en los primeros años del siglo XIX y presenciar desde la primera fila uno de los períodos más dramáticos y apasionantes de nuestra historia.",
      lang_code: "epub",
      domain_id: literatura.id,
      license_statement: "Episodios Nacionales",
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
      agent_id: agent_Leopoldo.id,
      book_id: regenta.id,
      role: "libro",
    },
    {
      agent_id: agent_Leopoldo.id,
      book_id: hijo.id,
      role: "libro",
    },
    {
      agent_id: agent_Benito.id,
      book_id: episodios.id,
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
      domain_id: literatura.id,
    },
    {
      name: "Drama",
      domain_id: literatura.id,
    },
  ];
  const [novela, drama] = await db.insert(genres).values(Genres).returning();

  /*************************************************************************/
  /*              INSERCIÓN DE LOS GÉNEROS EN LAS OBRAS                    */
  /*************************************************************************/

  const genresBook: booksGenresInsert[] = [
    {
      book_id: regenta.id,
      genre_id: drama.id,
    },
    {
      book_id: hijo.id,
      genre_id: drama.id,
    },
    {
      book_id: episodios.id,
      genre_id: novela.id,
    },
  ];
  await db.insert(booksGenres).values(genresBook);

  /*************************************************************************/
  /*                  INSERCIÓN DE LOS FAVORITOS                           */
  /*************************************************************************/
  const Favourites: favouritesInsert[] = [
    {
      user_id: leopoldo.id,
      book_id: regenta.id,
    },
    {
      user_id: leopoldo.id,
      book_id: episodios.id,
    },
    {
      user_id: benito.id,
      book_id: hijo.id,
    },
  ];

  await db.insert(favourites).values(Favourites);

  /*************************************************************************/
  /*                  INSERCIÓN DE DISCUSIONES                             */
  /*************************************************************************/
  const Discussions: discussionInsert[] = [
    {
      title: "¿Qué os ha parecido La Regenta?",
      id: leopoldo.id,
      book_id: regenta.id,
    },
    {
      title: "Opiniones sobre Episodios Nacionales",
      id: benito.id,
      book_id: episodios.id,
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
        discussion_id: discRegenta.id, 
        user_id: leopoldo.id,
        parent_id: null,
        content: "Me encanta el personaje de Ana Ozores.",
        created_at: new Date("2015-01-01T00:00:00Z"),
      },
      {
        discussion_id: discEpisodios.id,
        user_id: benito.id,
        parent_id: null,
        content: "Es una novela adelantada a su época",
        created_at: new Date("2015-01-01T00:00:00Z"),
      },
    ])
    .returning();

  const [respuesta1] = await db
    .insert(comments)
    .values([
      {
        discussion_id: discRegenta.id,
        user_id: benito.id,
        parent_id: comentario1.id,
        content: "Totalmente de acuerdo contigo.",
        created_at: new Date("2015-01-01T00:00:00Z"),
      },
    ])
    .returning();

  await db.insert(comments).values([
    {
      discussion_id: discRegenta.id,
      user_id: leopoldo.id,
      parent_id: respuesta1.id,
      content: "¡Me alegra que pensemos igual!",
      created_at: new Date("2015-01-01T00:00:00Z"),
    },
  ]);
}
