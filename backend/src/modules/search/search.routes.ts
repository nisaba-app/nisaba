// -----------------------------------------------------------------------------
// Search Routes
//
// The aggregator behind `GET /api/search`. Replaces the client-side fan-out
// over `/api/books`, `/api/agents` and `/api/users`, which all remain mounted
// for detail pages and other consumers.
// -----------------------------------------------------------------------------
import express, { type Router } from "express";
import searchControllers from "./search.controllers";

const router: Router = express.Router();

router.get("/", searchControllers.getSearch);

export default router;
