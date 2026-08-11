import z from "zod";
import { createInsertSchema } from "drizzle-zod";
import { agents, books } from "../db/schema";

const AgentSchema = createInsertSchema(agents).pick({
  name: true,
});

const BookSchema = createInsertSchema(books).pick({
  title: true,
  description: true,
});

export const BookFormSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  agents: AgentSchema.array(),
});

export type BookFormSchema = z.infer<typeof BookFormSchema>;
