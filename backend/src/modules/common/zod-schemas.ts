import {
  MINPAGE,
  PAGESIZEMAX,
  PAGESIZEMIN,
} from "@/config/default-schema-parameters";
import * as z from "zod";

export const QueryParamsSchema = z.strictObject({
  page: z.coerce.number().min(MINPAGE).optional(),
  pageSize: z.coerce.number().max(PAGESIZEMAX).min(PAGESIZEMIN).optional(),
  by: z.string().optional(),
  dir: z.string().optional(),
});

export type QueryParamsSchema = z.infer<typeof QueryParamsSchema>;
