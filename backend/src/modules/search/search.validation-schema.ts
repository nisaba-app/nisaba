// -----------------------------------------------------------------------------
// Search Validation Schema
//
// Parses `GET /api/search` query params into the flat, category-agnostic
// shape the service consumes.
//
// The object is intentionally non-strict and the service rebuilds the filter
// map from known keys only. `searchEntities` throws on any filter it does not
// recognise (`search-engine.ts:203-205`), which reaches clients as a 500; not
// forwarding unrecognised keys is what keeps this route a 400.
// -----------------------------------------------------------------------------
import { MINPAGE, PAGESIZEMAX, PAGESIZEMIN } from "@ft/shared/config";
import z from "zod";
import { SEARCH_CATEGORIES, SEARCH_ORDERS } from "./search.constants";

/** Facets arrive repeated (`?genre=a&genre=b`) or comma-free as an array. */
const facetValueSchema = z.union([z.string(), z.array(z.string())]);

export const SearchQueryParamsSchema = z.object({
  // Canonical vocabulary.
  q: z.string().optional(),
  category: z.enum(SEARCH_CATEGORIES).optional(),
  order: z.enum(SEARCH_ORDERS).optional(),
  domain: facetValueSchema.optional(),
  genre: facetValueSchema.optional(),
  topic: facetValueSchema.optional(),
  langCode: facetValueSchema.optional(),
  author: facetValueSchema.optional(),
  page: z.coerce.number().min(MINPAGE).optional(),
  pageSize: z.coerce.number().min(PAGESIZEMIN).max(PAGESIZEMAX).optional(),
  favouritedBookId: z.coerce.number().optional(),

  // Deprecated aliases, accepted for one window. See `search.service.ts`.
  title: z.string().optional(),
  name: z.string().optional(),
  fullName: z.string().optional(),
  domains: facetValueSchema.optional(),
  genres: facetValueSchema.optional(),
  topics: facetValueSchema.optional(),
  by: z.string().optional(),
  dir: z.string().optional(),
});

export type SearchQueryParamsSchema = z.infer<typeof SearchQueryParamsSchema>;
