import * as z from "zod";

export const QueryParamsSchema = z.strictObject({
  page: z.coerce.number().optional(),
  pageSize: z.coerce.number().max(10).optional(),
  by: z.string().optional(),
  dir: z.string().optional(),
});

export type QueryParamsSchema = z.infer<typeof QueryParamsSchema>;
