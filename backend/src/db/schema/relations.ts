//import { relations } from "drizzle-orm";
import { relations } from "drizzle-orm";
import { users } from "./users.ts";
import { agents } from "./agents.ts";
import { books } from "./books.ts";
import { booksContributions } from "./books-contributions.ts";
import { book_genres } from "./book-genres.ts";
import { genres } from "./genres.ts";
import { comments } from "./comments.ts";
import { favourites } from "./favourites.ts";
import { discussion } from "./discussions.ts";
import { formats } from "./formats.ts";
import { domains } from "./domains.ts";
import { topics } from "./topics.ts";
import { booksTopics } from "./books-topic.ts";

// Relación usuarios.

export const usersRelations = relations(users, ({ one, many }) => ({
  agent: one(agents, {
    fields: [users.user_id],
    references: [agents.user_id],
  }),

  comments: many(comments),

  discussions: many(discussion),

  favourites: many(favourites),
}));

// Relación autores.

export const agentsRelations = relations(agents, ({ one, many }) => ({
  user: one(users, {
    fields: [agents.user_id],
    references: [users.user_id],
  }),

  books: many(booksContributions),
}));

// Relación libros.

export const booksRelations = relations(books, ({ one, many }) => ({
  domain: one(domains, {
    fields: [books.domain_id],
    references: [domains.domain_id],
  }),

  topics: many(booksTopics),

  agents: many(booksContributions),

  genres: many(book_genres),

  favourites: many(favourites),

  discussions: many(discussion),

  formats: many(formats),
}));

// Relación géneros.

export const genresRelations = relations(genres, ({ one, many }) => ({
  domain: one(domains, {
    fields: [genres.domain_id],
    references: [domains.domain_id],
  }),
  books: many(book_genres),
}));

// Relación bookContributions.

export const booksContributionsRelations = relations(
  booksContributions,
  ({ one }) => ({
    agent: one(agents, {
      fields: [booksContributions.agent_id],
      references: [agents.agent_id],
    }),

    book: one(books, {
      fields: [booksContributions.book_id],
      references: [books.book_id],
    }),
  }),
);

// Relación género de los libros con los libros.

export const bookGenresRelations = relations(book_genres, ({ one }) => ({
  book: one(books, {
    fields: [book_genres.book_id],
    references: [books.book_id],
  }),

  genre: one(genres, {
    fields: [book_genres.genre_id],
    references: [genres.genre_id],
  }),
}));

// Relación Favourites

export const favouritesRelations = relations(favourites, ({ one }) => ({
  user: one(users, {
    fields: [favourites.user_id],
    references: [users.user_id],
  }),

  book: one(books, {
    fields: [favourites.book_id],
    references: [books.book_id],
  }),
}));

// Relación Formatos

export const formatsRelations = relations(formats, ({ one }) => ({
  book: one(books, {
    fields: [formats.book_id],
    references: [books.book_id],
  }),
}));

// Relación BookTopics

export const bookTopicsRelations = relations(booksTopics, ({ one }) => ({
  book: one(books, {
    fields: [booksTopics.book_id],
    references: [books.book_id],
  }),

  topic: one(topics, {
    fields: [booksTopics.topic_id],
    references: [topics.topic_id],
  }),
}));

// Relación Topics

export const topicsRelations = relations(topics, ({ one, many }) => ({
  books: many(booksTopics),

  parent: one(topics, {
    fields: [topics.parent_id],
    references: [topics.topic_id],
    relationName: "topicsReplies",
  }),

  children: many(topics, {
    relationName: "topicsReplies",
  }),
}));

// Relación Domains

export const domainsRelations = relations(domains, ({ many }) => ({
  genres: many(genres),

  books: many(books),
}));

// Relación Discussion

export const discussionRelations = relations(discussion, ({ one, many }) => ({
  user: one(users, {
    fields: [discussion.user_id],
    references: [users.user_id],
  }),
  book: one(books, {
    fields: [discussion.book_id],
    references: [books.book_id],
  }),

  comments: many(comments),
}));

// Relación Comments

export const commentRelations = relations(comments, ({ one, many }) => ({
  user: one(users, {
    fields: [comments.user_id],
    references: [users.user_id],
  }),
  discussion: one(discussion, {
    fields: [comments.discussion_id],
    references: [discussion.discussion_id],
  }),
  parent: one(comments, {
    fields: [comments.parent_id],
    references: [comments.comment_id],
    relationName: "commentReplies",
  }),

  /** "Relation name" permite establecer relaciones bidireccionales. Esto permite que podamos
   *  recorrer el listado de comentarios tanto hacia arriba como hacia abajo.
   *  por supuesto el relationName tiene que ser el mismo entre hijos y padres*/

  children: many(comments, {
    relationName: "commentReplies",
  }),
}));
