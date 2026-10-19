import express, { type Router } from "express";
import privacyControllers from "./privacy.controllers";
import { validateSession } from "@/middleware/authorization";

const router: Router = express.Router();

router.get("/export", validateSession, privacyControllers.exportMyData);

export default router;
