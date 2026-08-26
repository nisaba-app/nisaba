import { searchAgents } from "@/database/queries/agent.queries";
import { type Request, type Response } from "express";
import { agentsRepository } from "./agents.repository";

export async function getAllAgents(req: Request, res: Response) {
  const { page, pageSize, by, dir, ...query } = req.query;
  const data = await searchAgents(
    query,
    { page: Number(page), pageSize: Number(pageSize) },
    { by: String(by), dir: String(dir) },
  );
  return res.json({ data });
}

export async function getAgent(req: Request, res: Response) {
  const id = Number(req.params.id);
  const agent = await agentsRepository.getById(id);
  if (agent) {
    res.sendSuccess({ data: agent, status: 200 });
  } else {
    res.sendError({
      code: "NOT_FOUND",
      details: "agent not found",
    });
  }
}

export async function insertAgent(req: Request, res: Response) {
  const { body } = req;

  const created = await agentsRepository.insert({ ...body });
  if (created) {
    res.sendSuccess({ data: created, status: 201 });
  } else {
    res.sendError({
      code: "INTERNAL_ERROR",
      details: "Failed to insert agent",
    });
  }
}

export async function upsertByIdAgent(req: Request, res: Response) {
  const body = req.body;
  const upsert = await agentsRepository.upsertById(body);
  if (upsert) {
    res.sendSuccess({ data: upsert, status: 201 });
  } else {
    res.sendError({
      code: "INTERNAL_ERROR",
      details: "Failed to update or insert agent",
    });
  }
}

export async function deleteAgent(req: Request, res: Response) {
  const id = Number(req.params.id);
  const deleted = await agentsRepository.delete(id);
  if (deleted) {
    res.sendSuccess({ data: deleted, status: 200 });
  } else {
    res.sendError({
      code: "NOT_FOUND",
      details: "agent not found",
    });
  }
}

export async function updateAgent(req: Request, res: Response) {
  const id = Number(req.params.id);
  const body = req.body;
  const updated = await agentsRepository.update(id, {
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
  if (updated) {
    res.sendSuccess({ data: updated, status: 200 });
  } else {
    res.sendError({
      code: "NOT_FOUND",
      details: "agent not found",
    });
  }
}
