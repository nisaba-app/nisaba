import { z } from "zod";
export const userSelectSchema = z.strictObject({
  id: z.string().min(1),
});
