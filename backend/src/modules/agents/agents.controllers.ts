import { searchAgents } from "@/database/queries/agent.queries";
import { type Request, type Response } from "express";
import { agentsRepository } from "./agents.repository";
import type {
  AgentInsertSchema,
  AgentQueryParamsSchema,
  AgentUpdateSchema,
} from "./agents.validation-schema";

async function getAllAgents(req: Request, res: Response) {
  const { page, pageSize, by, dir, ...query } =
    req.query as AgentQueryParamsSchema;
  const data = await searchAgents(
    query,
    { page: Number(page), pageSize: Number(pageSize) },
    { by: String(by), dir: String(dir) },
  );
  return res.sendSuccess({ data });
}

async function getAgent(req: Request, res: Response) {
  const id = Number(req.params.id);
  const agent = await agentsRepository.getById(id);
  if (agent) {
    return res.sendSuccess({ data: agent });
  } else {
    return res.sendError({ code: "AGENT_NOT_FOUND" });
  }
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

export async function upsertByIdAgent(req: Request, res: Response) {
  const body = req.body;

  const created = await agentsRepository.insert({
    name: body.name,
    aliases: body.aliases,
    bio: body.bio,
    externalUrls: body.external_urls,
    userId: body.userId,
    pgId: body.pgId,
    birthDate: body.birthDate,
    deathDate: body.death_date,
    createdAt: body.createdAt,
    updatedAt: body.updatedAt,
  });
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
  getAgent,
  insertAgent,
  deleteAgent,
  updateAgent,
};
