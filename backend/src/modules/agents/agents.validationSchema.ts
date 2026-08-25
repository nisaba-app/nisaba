import * as z from "zod";
import { QueryParamsSchema } from "../common/zod-schemas";

export const AgentQueryParamsSchema = QueryParamsSchema.extend({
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
});

export type AgentQueryParamsSchema = z.infer<typeof AgentQueryParamsSchema>;
