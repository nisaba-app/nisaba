// -----------------------------------------------------------------------------
// Agent Validation Schema
//
// Zod schemas for agent insert, update, and query validation.
// Defines AgentSchema, AgentInsertSchema, AgentUpdateSchema, and
// AgentQueryParamsSchema used by controllers and route middleware.
// -----------------------------------------------------------------------------
import * as z from "zod";
import { QueryParamsSchema } from "../common/zod-schemas";

// Base schema for agents
const AgentSchema = z.strictObject({
  name: z.string(),
  aliases: z.string().array(),
  bio: z.string(),
  externalUrls: z.string().array(),
  birthDate: z.coerce.number(),
  deathDate: z.coerce.number(),
});

// Take AgentSchema as base schema and set `aliases`, `externalUrls` and `deathDate` to optional
export const AgentInsertSchema = AgentSchema.partial({
  aliases: true,
  externalUrls: true,
  deathDate: true,
});

// Take AgentSchema as base schema and set all fields as optional
export const AgentUpdateSchema = AgentSchema.partial();

// Take some fields from `AgentSchema` as optional, all fields from `QueryParamsSchema` and add new fields
export const AgentQueryParamsSchema = z.strictObject({
  ...AgentSchema.pick({
    name: true,
    birthDate: true,
    deathDate: true,
  }).partial().shape,
  ...QueryParamsSchema.shape,
  dateStartAfter: z.coerce.date().optional(),
  dateStartBefore: z.coerce.date().optional(),
  dateEndBefore: z.coerce.date().optional(),
  dateEndAfter: z.coerce.date().optional(),
  booksTitle: z.string().optional(),
  genres: z.string().optional(),
  domain: z.string().optional(),
  topic: z.string().optional(),
});

/* export const AgentQueryParamsSchema2 = QueryParamsSchema.extend({
  name: z.string().optional(),

  birthDate: z.coerce.date().optional(),
  deathDate: z.coerce.date().optional(),

  dateStartAfter: z.coerce.date().optional(),
  dateStartBefore: z.coerce.date().optional(),

  dateEndBefore: z.coerce.date().optional(),
  dateEndAfter: z.coerce.date().optional(),

  booksTitle: z.string().optional(),
  genres: z.string().optional(),
  domain: z.string().optional(),

  topic: z.string().optional(),
}); */

export type AgentInsertSchema = z.infer<typeof AgentInsertSchema>;
export type AgentUpdateSchema = z.infer<typeof AgentUpdateSchema>;
export type AgentQueryParamsSchema = z.infer<typeof AgentQueryParamsSchema>;
