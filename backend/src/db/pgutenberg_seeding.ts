import { db } from "./db";
import { and, eq, isNull } from "drizzle-orm";
import { books } from "./schema/books";
import { agents } from "./schema/agents";
import { domains } from "./schema/domains";
import { genres } from "./schema/genres";
import { topics } from "./schema/topics";
import { formats } from "./schema/formats";
import { booksContributions } from "./schema/books-contributions";
import { booksGenres } from "./schema/books-genres";
import { booksTopics } from "./schema/books-topic";

interface BookAgent {
  role: string;
  pg_id: number;
  name: string;
  aliases?: string[];
  external_urls?: string[];
}

interface BookFormat {
  mime_type: string;
  file_url: string;
}

interface BookTopic {
  heading: string;
  subtopics?: string[];
}

interface BookTaxonomy {
  domain: string;
  genres: string[];
  topics: BookTopic[];
}

interface Book {
  title: string;
  issued_date: string;
  description: string;
  lang_code: string;
  agents: BookAgent[];
  formats: BookFormat[];
  taxonomy: BookTaxonomy;
  pg_download_count: number;
  pg_id: number;
  md_cover_image_url: string;
  license_statement: string;
}

const books_pg: Book[] = [
  {
    title: "The Magna Carta",
    issued_date: "2006-03-01",
    agents: [
      {
        role: "author",
        pg_id: 216,
        name: "Anonymous",
        aliases: ["Anonyme", "Anonymous, Anonymous"],
        external_urls: ["https://en.wikipedia.org/wiki/Anonymous_work"],
      },
    ],
    description:
      "Wikipedia page about this book: https://en.wikipedia.org/wiki/Magna_Carta",
    lang_code: "en",
    formats: [
      {
        mime_type: "text/html",
        file_url: "https://www.gutenberg.org/ebooks/10000.html.images",
      },
      {
        mime_type: "application/epub+zip",
        file_url: "https://www.gutenberg.org/ebooks/10000.epub3.images",
      },
    ],
    taxonomy: {
      domain: "Law & Government",
      genres: [
        "British History",
        "British Law",
        "European Government",
        "Law & Legal Studies",
        "Medieval History",
      ],
      topics: [
        {
          heading: "Magna Carta",
        },
        {
          heading: "Constitutional history",
          subtopics: ["England", "Sources"],
        },
      ],
    },
    pg_download_count: 1670,
    pg_id: 10000,
    md_cover_image_url:
      "https://www.gutenberg.org/cache/epub/10000/pg10000.cover.medium.jpg",
    license_statement: "Public domain in the USA.",
  },
  {
    title: "365 Foreign Dishes\r\nA Foreign Dish for Every Day in the Year",
    issued_date: "2003-11-01",
    agents: [
      {
        role: "author",
        pg_id: 49,
        name: "Unknown",
        external_urls: ["ebooks/author/216"],
      },
    ],
    description:
      '"365 Foreign Dishes" is a culinary collection written in the early 20th century. This cookbook presents a diverse array of recipes from around the world, providing a different international dish for each day of the year, making it a potentially invaluable resource for adventurous cooks or anyone looking to expand their culinary repertoire.  The opening of the book unveils a selection of recipes for the month of January, starting with Austrian Goulash and followed by dishes such as East India Fish and English Gems. Each recipe is presented with concise instructions covering preparation methods and ingredients, allowing readers to easily follow along. The dishes vary widely in flavor and technique, showcasing ingredients from fully spiced stews to delicate desserts like Bavarian Pear Pudding. This portion offers a glimpse into the rich diversity of international cuisine, appealing to those interested in cooking and exploring global flavors. (This is an automatically generated summary.)',
    lang_code: "en",
    formats: [
      {
        mime_type: "text/html",
        file_url: "https://www.gutenberg.org/ebooks/10011.html.images",
      },
      {
        mime_type: "application/epub+zip",
        file_url: "https://www.gutenberg.org/ebooks/10011.epub3.images",
      },
    ],
    taxonomy: {
      domain: "Science & Technology",
      genres: ["Technology & Engineering"],
      topics: [
        {
          heading: "Cooking",
        },
      ],
    },
    pg_download_count: 584,
    pg_id: 10011,
    md_cover_image_url:
      "https://www.gutenberg.org/cache/epub/10011/pg10011.cover.medium.jpg",
    license_statement: "Public domain in the USA.",
  },
];

await db.transaction(async (tempTransaction) => {
  for (const book of books_pg) {
    // Domain
    const [domainRow] = await tempTransaction
      .insert(domains)
      .values({ name: book.taxonomy.domain })
      .onConflictDoUpdate({
        target: domains.name,
        set: { name: book.taxonomy.domain },
      })
      .returning({ id: domains.id });
    const domainId = domainRow.id;

    // Book
    const bookValues = {
      pg_id: book.pg_id,
      title: book.title,
      description: book.description,
      lang_code: book.lang_code,
      domain_id: domainId,
      issued_date: book.issued_date,
      pg_download_count: book.pg_download_count,
      md_cover_image_url: book.md_cover_image_url,
      license_statement: book.license_statement,
    };
    const [bookRow] = await tempTransaction
      .insert(books)
      .values(bookValues)
      .onConflictDoUpdate({ target: books.pg_id, set: bookValues })
      .returning({ id: books.id });
    const bookId = bookRow.id;

    // Agents → books_contributions
    for (const agent of book.agents) {
      const agentValues = {
        name: agent.name,
        aliases: agent.aliases ?? [],
        external_urls: agent.external_urls ?? [],
        pg_id: agent.pg_id,
      };
      const [agentRow] = await tempTransaction
        .insert(agents)
        .values(agentValues)
        .onConflictDoUpdate({ target: agents.pg_id, set: agentValues })
        .returning({ id: agents.id });

      await tempTransaction
        .insert(booksContributions)
        .values({
          book_id: bookId,
          agent_id: agentRow.id,
          role: agent.role,
        })
        .onConflictDoNothing();
    }

    // Formats
    for (const format of book.formats) {
      await tempTransaction
        .insert(formats)
        .values({
          book_id: bookId,
          mime_type: format.mime_type,
          file_url: format.file_url,
        })
        .onConflictDoNothing();
    }

    // Genres → books_genres
    for (const genreName of book.taxonomy.genres) {
      const [genreRow] = await tempTransaction
        .insert(genres)
        .values({ name: genreName, domain_id: domainId })
        .onConflictDoUpdate({
          target: genres.name,
          set: { domain_id: domainId },
        })
        .returning({ id: genres.id });

      await tempTransaction
        .insert(booksGenres)
        .values({ book_id: bookId, genre_id: genreRow.id })
        .onConflictDoNothing();
    }

    // Topics (and subtopics) → books_topics
    for (const topic of book.taxonomy.topics) {
      const [existingRoot] = await tempTransaction
        .select({ id: topics.id })
        .from(topics)
        .where(and(eq(topics.name, topic.heading), isNull(topics.parent_id)));
      let topicId: number;
      if (existingRoot) {
        topicId = existingRoot.id;
      } else {
        const [row] = await tempTransaction
          .insert(topics)
          .values({ name: topic.heading, parent_id: null })
          .returning({ id: topics.id });
        topicId = row.id;
      }

      await tempTransaction
        .insert(booksTopics)
        .values({ book_id: bookId, topic_id: topicId })
        .onConflictDoNothing();

      for (const subtopic of topic.subtopics ?? []) {
        const [subtopicRow] = await tempTransaction
          .insert(topics)
          .values({ name: subtopic, parent_id: topicId })
          .onConflictDoUpdate({
            target: [topics.name, topics.parent_id],
            set: { name: subtopic },
          })
          .returning({ id: topics.id });

        await tempTransaction
          .insert(booksTopics)
          .values({ book_id: bookId, topic_id: subtopicRow.id })
          .onConflictDoNothing();
      }
    }
  }
});
