// -----------------------------------------------------------------------------
// Book types for Gutenberg bulk import.
// Single source of truth for the book payload shape (matches gutenberg_parser
// --bridge output). Used by the upsert service, the import controller, and tests.
// -----------------------------------------------------------------------------

export interface BookAgent {
  role: string;
  pg_id: number;
  name: string;
  aliases?: string[];
  birth_date?: number;
  death_date?: number;
  external_urls?: string[];
  image?: string;
  bio?: string;
}

export interface BookFormat {
  mime_type: string;
  file_url: string;
}

export interface BookTopic {
  heading: string;
  subtopics?: string[];
}

export interface BookTaxonomy {
  domain: string;
  genres: string[];
  topics: BookTopic[];
}

export interface Book {
  title: string;
  alternative_titles: string[];
  issued_date: string;
  description: string;
  lang_code: string;
  agents: BookAgent[];
  formats: BookFormat[];
  taxonomy: BookTaxonomy;
  pg_download_count: number;
  pg_id: number;
  external_cover_url: string;
  license_statement: string;
}

export interface UpsertResult {
  processed: number;
  failed: { pg_id: number; error: string }[];
}
