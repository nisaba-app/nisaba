//import { relations } from "drizzle-orm";
import { relations } from "drizzle-orm";
import { users } from "./users.ts";
import { agents } from "./agents.ts";
import { books } from "./books.ts";
import { booksContributions } from "./books-contributions.ts";
import { booksGenres } from "./books-genres.ts";
import { genres } from "./genres.ts";
import { comments } from "./comments.ts";
import { favourites } from "./favourites.ts";
import { discussions } from "./discussions.ts";
import { formats } from "./formats.ts";
import { domains } from "./domains.ts";
import { topics } from "./topics.ts";
import { booksTopics } from "./books-topic.ts";
import { domainsGenres } from "./domains-genres";
import { conversations } from "./conversations.ts";
import { messages } from "./messages.ts";
import { followers } from "./followers.ts";

// Relación usuarios.

export const usersRelations = relations(users, ({ one, many }) => ({
  agent: one(agents, {
    fields: [users.id],
    references: [agents.userId],
  }),

  comments: many(comments),

  discussions: many(discussions),

  favourites: many(favourites),

  conversationAsUser: many(conversations, {
    relationName: "conversationUser",
  }),

  conversationAsPartner: many(conversations, {
    relationName: "conversationPartner",
  }),

  sentMessages: many(messages),

  following: many(followers, { relationName: "user_following" }),

  followers: many(followers, { relationName: "user_followers" }),
}));

export const followersRelations = relations(followers, ({ one }) => ({
  follower: one(users, {
    fields: [followers.followerId],
    references: [users.id],
    relationName: "user_following",
  }),
  following: one(users, {
    fields: [followers.followingId],
    references: [users.id],
    relationName: "user_followers",
  }),
}));
// Relación autores.

export const agentsRelations = relations(agents, ({ one, many }) => ({
  user: one(users, {
    fields: [agents.userId],
    references: [users.id],
  }),

  books: many(booksContributions),
}));

// Relación libros.

export const booksRelations = relations(books, ({ one, many }) => ({
  domain: one(domains, {
    fields: [books.domainId],
    references: [domains.id],
  }),

  topics: many(booksTopics),

  agents: many(booksContributions),

  genres: many(booksGenres),

  favourites: many(favourites),

  discussions: many(discussions),

  formats: many(formats),
}));

// Relación géneros.

export const genresRelations = relations(genres, ({ many }) => ({
  domain: many(domainsGenres),

  books: many(booksGenres),
}));

// Relación bookContributions.

export const booksContributionsRelations = relations(
  booksContributions,
  ({ one }) => ({
    agent: one(agents, {
      fields: [booksContributions.agentId],
      references: [agents.id],
    }),

    book: one(books, {
      fields: [booksContributions.bookId],
      references: [books.id],
    }),
  }),
);

// Relación género de los libros con los libros.

export const booksGenresRelations = relations(booksGenres, ({ one }) => ({
  book: one(books, {
    fields: [booksGenres.bookId],
    references: [books.id],
  }),

  genre: one(genres, {
    fields: [booksGenres.genreId],
    references: [genres.id],
  }),
}));

// Relación Favourites

export const favouritesRelations = relations(favourites, ({ one }) => ({
  user: one(users, {
    fields: [favourites.userId],
    references: [users.id],
  }),

  book: one(books, {
    fields: [favourites.bookId],
    references: [books.id],
  }),
}));

// Relación Formatos

export const formatsRelations = relations(formats, ({ one }) => ({
  book: one(books, {
    fields: [formats.bookId],
    references: [books.id],
  }),
}));

// Relación BookTopics

export const bookTopicsRelations = relations(booksTopics, ({ one }) => ({
  book: one(books, {
    fields: [booksTopics.bookId],
    references: [books.id],
  }),

  topic: one(topics, {
    fields: [booksTopics.topicId],
    references: [topics.id],
  }),
}));

// Relación Topics

export const topicsRelations = relations(topics, ({ one, many }) => ({
  books: many(booksTopics),

  parent: one(topics, {
    fields: [topics.parentId],
    references: [topics.id],
    relationName: "topicsReplies",
  }),

  children: many(topics, {
    relationName: "topicsReplies",
  }),
}));

// Relación Domains

export const domainsRelations = relations(domains, ({ many }) => ({
  genres: many(domainsGenres),

  books: many(books),
}));

// Relación Discussion

export const discussionsRelations = relations(discussions, ({ one, many }) => ({
  user: one(users, {
    fields: [discussions.userId],
    references: [users.id],
  }),
  book: one(books, {
    fields: [discussions.bookId],
    references: [books.id],
  }),

  comments: many(comments),
}));

// Relación Comments

export const commentRelations = relations(comments, ({ one, many }) => ({
  user: one(users, {
    fields: [comments.userId],
    references: [users.id],
  }),
  discussion: one(discussions, {
    fields: [comments.discussionId],
    references: [discussions.id],
  }),
  parent: one(comments, {
    fields: [comments.parentId],
    references: [comments.id],
    relationName: "commentReplies",
  }),

  /** "Relation name" permite establecer relaciones bidireccionales. Esto permite que podamos
   *  recorrer el listado de comentarios tanto hacia arriba como hacia abajo.
   *  por supuesto el relationName tiene que ser el mismo entre hijos y padres*/

  children: many(comments, {
    relationName: "commentReplies",
  }),
}));

// Relación domainsGenres.

export const domainsGenresRelations = relations(domainsGenres, ({ one }) => ({
  domain: one(domains, {
    fields: [domainsGenres.domainId],
    references: [domains.id],
  }),

  genre: one(genres, {
    fields: [domainsGenres.genreId],
    references: [genres.id],
  }),
}));

// Relación Conversations.

export const conversationsRelations = relations(
  conversations,
  ({ one, many }) => ({
    user: one(users, {
      fields: [conversations.userId],
      references: [users.id],
      relationName: "conversationUser",
    }),

    partner: one(users, {
      fields: [conversations.partnerId],
      references: [users.id],
      relationName: "conversationPartner",
    }),

    message: many(messages),
  }),
);

// Relación Mensajes.

export const messagesRelations = relations(messages, ({ one }) => ({
  conversation: one(conversations, {
    fields: [messages.conversationId],
    references: [conversations.id],
  }),

  sender: one(users, {
    fields: [messages.senderId],
    references: [users.id],
  }),
}));
