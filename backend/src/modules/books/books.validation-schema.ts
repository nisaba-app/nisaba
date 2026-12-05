// -----------------------------------------------------------------------------
// Book Validation Schema
//
// Zod schemas for book and agent forms used in validation. Defines
// AgentFormSchema, BookFormSchema, BookWithAgentFormSchema, and
// BookQueryParamsSchema extending the common QueryParamsSchema.
// -----------------------------------------------------------------------------
import z from "zod";
import { QueryParamsSchema } from "../common/zod-schemas";
import { ImageSourceUrlSchema } from "@/lib/images/image-source";
// import { createInsertSchema } from "drizzle-zod";
// import { agents, books } from "../db/schema";

//const AgentFormSchema = createInsertSchema(agents)
//  .pick({
//    name: true,
//  })
//  .extend({ role: z.string() });

//const BookFormSchema = createInsertSchema(books).pick({
//  title: true,
//  description: true,
//});

const AgentFormSchema = z.object({
  name: z.string().min(1),
  role: z.string().min(1),
});

export type AgentFormSchema = z.infer<typeof AgentFormSchema>;

const BookFormSchema = z.object({
  title: z.string().min(1),
  description: z.string(),
});

export type BookFormSchema = z.infer<typeof BookFormSchema>;

export const BookWithAgentFormSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  lang_code: z.string().min(1),
  license_statement: z.string().default("unknown"),
  agents: AgentFormSchema.array(),
  externalCoverUrl: ImageSourceUrlSchema.nullable().optional(),
  localCoverPath: z.string().startsWith("/").nullable().optional(),
});

export type BookWithAgentFormSchema = z.infer<typeof BookWithAgentFormSchema>;

export const FilterQueryParamsSchema = QueryParamsSchema.extend({
  q: z.string().optional(),
  ids: z.union([z.string(), z.array(z.string())]).optional(),
});

export type FilterQueryParamsSchema = z.infer<typeof FilterQueryParamsSchema>;

export const BookQueryParamsSchema = QueryParamsSchema.extend({
  title: z.string().optional(),
  alternativeTitles: z.string().optional(),
  langCode: z.string().optional(),
  domainId: z.coerce.number().optional(),
  genres: z.union([z.string(), z.array(z.string())]).optional(),

  id: z.coerce.number().optional(),
  pgId: z.coerce.number().optional(),

  issuedDate: z.coerce.date().optional(),
  issuedDateBefore: z.coerce.date().optional(),
  issuedDateAfter: z.coerce.date().optional(),

  viewCountMin: z.coerce.number().optional(),
  viewCountMax: z.coerce.number().optional(),

  downloadCount: z.coerce.number().optional(),

  pgDownloadCount: z.coerce.number().optional(),
  pgDownloadCountMin: z.coerce.number().optional(),
  pgDownloadCountMax: z.coerce.number().optional(),

  licenseStatement: z.coerce.date().optional(),

  createdAt: z.coerce.date().optional(),
  createdAtMin: z.coerce.date().optional(),
  createdAtMax: z.coerce.date().optional(),

  updatedAt: z.coerce.date().optional(),
  updatedAtMin: z.coerce.date().optional(),
  updatedAtMax: z.coerce.date().optional(),

  topics: z.union([z.string(), z.array(z.string())]).optional(),
  domains: z.union([z.string(), z.array(z.string())]).optional(),
  formats: z.string().optional(),
  agents: z.string().optional(),
  discussions: z.string().optional(),
  comments: z.string().optional(),
});

export type BookQueryParamsSchema = z.infer<typeof BookQueryParamsSchema>;
