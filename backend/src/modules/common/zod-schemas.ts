// -----------------------------------------------------------------------------
// Common Zod Schemas
//
// Shared validation schemas used across modules. Defines QueryParamsSchema
// (pagination, sorting) and IdParamSchema (numeric non-negative id).
// -----------------------------------------------------------------------------
import { MINPAGE, PAGESIZEMAX, PAGESIZEMIN } from "@ft/shared/config";
import * as z from "zod";

export const QueryParamsSchema = z.strictObject({
  page: z.coerce.number().int().min(MINPAGE).optional(),
  pageSize: z.coerce
    .number()
    .int()
    .max(PAGESIZEMAX)
    .min(PAGESIZEMIN)
    .optional(),
  by: z.string().optional(),
  dir: z.string().optional(),
});

export const IdParamSchema = z.object({
  id: z.coerce.number().nonnegative().max(2147483647),
});

export const UserIdParamSchema = z.object({
  userId: z.string(),
});

export type QueryParamsSchema = z.infer<typeof QueryParamsSchema>;
export type IdParamSchema = z.infer<typeof IdParamSchema>;
export type UserIdParamSchema = z.infer<typeof UserIdParamSchema>;
