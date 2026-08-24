import z from "zod";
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
});

export type BookWithAgentFormSchema = z.infer<typeof BookWithAgentFormSchema>;

export const BookQueryParamsSchema = z.strictObject({
  //lang_code: z.string().optional(),
  title: z.string().optional(),
  alternativeTitles: z.string().optional(),
  langCode: z.string().optional(),
  domainId: z.coerce.number().optional(),
  page: z.coerce.number().optional(),
  pageSize: z.coerce.number().optional(),
  genres: z.string().optional(),
  by: z.string().optional(),
  dir: z.string().optional(),
});

export type BookQueryParamsSchema = z.infer<typeof BookQueryParamsSchema>;
