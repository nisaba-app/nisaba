import z from "zod";
import { QueryParamsSchema } from "../common/zod-schemas";

export const UsersQueryParamsSchema = QueryParamsSchema.extend({
  fullName: z.string().optional(),
  username: z.string().optional(),
  role: z.string().optional(),
});

export type UsersQueryParamsSchema = z.infer<typeof UsersQueryParamsSchema>;
