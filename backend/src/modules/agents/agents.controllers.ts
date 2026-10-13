// -----------------------------------------------------------------------------
// Agent Controllers
//
// Express request handlers for agent CRUD and search. Delegates to
// agentsRepository and uses agent validation schemas for input checks.
// -----------------------------------------------------------------------------
import { searchAgents } from "@/database/queries/agent.queries";
import { type Request, type Response } from "express";
import { agentsRepository } from "./agents.repository";
import type {
  AgentInsertSchema,
  AgentQueryParamsSchema,
  AgentUpdateSchema,
} from "./agents.validation-schema";

async function getAllAgents(req: Request, res: Response) {
  const { page, pageSize, by, dir, ...filters } =
    req.query as AgentQueryParamsSchema;
  const { data, meta } = await searchAgents({
    filters,
    pagination: {
      page: page !== undefined ? Number(page) : undefined,
      pageSize: pageSize !== undefined ? Number(pageSize) : undefined,
    },
    sort: {
      by: by !== undefined ? String(by) : undefined,
      dir: dir !== undefined ? String(dir) : undefined,
    },
  });
  return res.sendSuccess({ data, meta });
}

async function getAgentById(req: Request, res: Response) {
  const id = Number(req.params.id);
  const { data } = await searchAgents({
    filters: { id },
    pagination: { skipCount: true, pageSize: 1 },
  });
  const [agent] = data;
  if (!agent) return res.sendError({ code: "AGENT_NOT_FOUND" });
  res.sendSuccess({ data: agent });
}

async function insertAgent(req: Request, res: Response) {
  const body = req.body as AgentInsertSchema;
  const created = await agentsRepository.insert({ ...body });
  if (created) {
    return res.sendSuccess({ data: created, status: 201 });
  } else {
    return res.sendError({ code: "AGENT_CREATION_ERROR" });
  }
}

async function deleteAgent(req: Request, res: Response) {
  const id = Number(req.params.id);
  const deleted = await agentsRepository.delete(id);
  if (deleted) {
    return res.sendSuccess({ data: deleted });
  } else {
    return res.sendError({ code: "AGENT_NOT_FOUND" });
  }
}

async function updateAgent(req: Request, res: Response) {
  const id = Number(req.params.id);
  const body = req.body as AgentUpdateSchema;
  const updated = await agentsRepository.update(id, { ...body });
  if (updated) {
    return res.sendSuccess({ data: updated });
  } else {
    return res.sendError({ code: "AGENT_NOT_FOUND" });
  }
}

export default {
  getAllAgents,
  getAgentById,
  insertAgent,
  deleteAgent,
  updateAgent,
};
