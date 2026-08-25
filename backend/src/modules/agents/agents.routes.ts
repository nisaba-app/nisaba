import express, { type Router, type Express, type Request, type Response } from "express";
import { getAllAgents } from "./agents.controllers";
import { validateQueryParams } from "@/middleware/validate";
import { AgentQueryParamsSchema } from "./agents.validationSchema";

const router: Router = express.Router();

router.get("/", validateQueryParams(AgentQueryParamsSchema), getAllAgents)

export default router;