import { searchAgents } from "@/database/queries/agent.queries";
import type { agentSelect } from "@/database/schema";
import { type Request, type Response } from "express";

export async function getAllAgents(req: Request, res: Response) {
  const { page, pageSize, by, dir, ...query } = req.query;
  const data = await searchAgents(
    query,
    { page: Number(page), pageSize: Number(pageSize) },
    { by: String(by), dir: String(dir) },
  );
  return res.json({ data });
}
