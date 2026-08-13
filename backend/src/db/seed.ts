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
  type bookGenresInsertion,
  book_genres,
  type booksContributionsInsert,
  favourites,
  type domainsInsert,
  domains,
} from "../db/schema/index.ts";
import {
  type favouritesInsert,
  type commentInsert,
  type discussionInsert,
  comments,
  discussion,
} from "../db/schema";

export async function seed() {
  await db.execute(sql`
        TRUNCATE TABLE
            comments,
            discussions,
            favourites,
            books_contributions,
            book_genres,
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
      full_name: "Leopoldo Alas Clarín",
      username: "Leopoldo",
      email: "Leopoldo@gmail.com",
      password: "xxxxxxx",
    },
    {
      full_name: "Benito Pérez Galdos",
      username: "Benito",
      email: "Benito@gmail.com",
      password: "oooooooo",
    },
  ];

  const [leopoldo, benito] = await db.insert(users).values(Users).returning();

  /*************************************************************************/
  /*                  INSERCIÓN DEL AGENTE                                 */
  /*************************************************************************/

  const Agents: agentInsert[] = [
    {
      name: "Leopoldo",
      bio: "Escritor generacion del 98",
      user_id: leopoldo.user_id,
      birth_date: "1852-04-25",
      death_date: "1901-06-13",
    },
    {
      name: "Benito",
      bio: "Escritor español",
      user_id: benito.user_id,
      birth_date: "1843-02-10",
      death_date: "1920-01-04",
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
      domain_id: literatura.domain_id,
      license_statement: "La Regenta",
    },
    {
      title: "Su único hijo",
      description:
        "En una triste y aburrida ciudad de provincias española, un hombre débil y sin fortuna, Bonifacio Reyes, vive sometido a la voluntad de su mujer, Emma, que lo tiraniza.",
      lang_code: "epub",
      domain_id: literatura.domain_id,
      license_statement: "Su único hijo",
    },
    {
      title: "Episodios nacionales",
      description:
        "Las memorias de Gabriel Araceli, héroe de la Independencia, nos permiten zambullirnos en los primeros años del siglo XIX y presenciar desde la primera fila uno de los períodos más dramáticos y apasionantes de nuestra historia.",
      lang_code: "epub",
      domain_id: literatura.domain_id,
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
      agent_id: agent_Leopoldo.agent_id,
      book_id: regenta.book_id,
      role: "libro",
    },
    {
      agent_id: agent_Leopoldo.agent_id,
      book_id: hijo.book_id,
      role: "libro",
    },
    {
      agent_id: agent_Benito.agent_id,
      book_id: episodios.book_id,
      role: "libro",
    },
  ];

  await db.insert(booksContributions).values(agentBooks);

  /*************************************************************************/
  /*                INSERCIÓN DE LOS TIPOS DE GÉNEROS                      */
  /*************************************************************************/

  const Genres: genreInsert[] = [
    {
      category: "Novela histórica",
      domain_id: literatura.domain_id,
    },
    {
      category: "Drama",
      domain_id: literatura.domain_id,
    },
  ];
  const [novela, drama] = await db.insert(genres).values(Genres).returning();

  /*************************************************************************/
  /*              INSERCIÓN DE LOS GÉNEROS EN LAS OBRAS                    */
  /*************************************************************************/

  const genresBook: bookGenresInsertion[] = [
    {
      book_id: regenta.book_id,
      genre_id: drama.genre_id,
    },
    {
      book_id: hijo.book_id,
      genre_id: drama.genre_id,
    },
    {
      book_id: episodios.book_id,
      genre_id: novela.genre_id,
    },
  ];
  await db.insert(book_genres).values(genresBook);

  /*************************************************************************/
  /*                  INSERCIÓN DE LOS FAVORITOS                           */
  /*************************************************************************/
  const Favourites: favouritesInsert[] = [
    {
      user_id: leopoldo.user_id,
      book_id: regenta.book_id,
    },
    {
      user_id: leopoldo.user_id,
      book_id: episodios.book_id,
    },
    {
      user_id: benito.user_id,
      book_id: hijo.book_id,
    },
  ];

  await db.insert(favourites).values(Favourites);

  /*************************************************************************/
  /*                  INSERCIÓN DE DISCUSIONES                             */
  /*************************************************************************/
  const Discussions: discussionInsert[] = [
    {
      title: "¿Qué os ha parecido La Regenta?",
      user_id: leopoldo.user_id,
      book_id: regenta.book_id,
    },
    {
      title: "Opiniones sobre Episodios Nacionales",
      user_id: benito.user_id,
      book_id: episodios.book_id,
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
        discussion_id: discRegenta.discussion_id,
        user_id: leopoldo.user_id,
        parent_id: null,
        content: "Me encanta el personaje de Ana Ozores.",
      },
      {
        discussion_id: discRegenta.discussion_id,
        user_id: benito.user_id,
        parent_id: null,
        content: "Es una novela adelantada a su época.",
      },
    ])
    .returning();

  const [respuesta1] = await db
    .insert(comments)
    .values([
      {
        discussion_id: discRegenta.discussion_id,
        user_id: benito.user_id,
        parent_id: comentario1.comment_id,
        content: "Totalmente de acuerdo contigo.",
      },
    ])
    .returning();

  await db.insert(comments).values([
    {
      discussion_id: discRegenta.discussion_id,
      user_id: leopoldo.user_id,
      parent_id: respuesta1.comment_id,
      content: "¡Me alegra que pensemos igual!",
    },
  ]);
}
