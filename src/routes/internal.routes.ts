import { Router } from "express";
import handleFindCaptains from "../controllers/findCaptains.controller.js";

// called by other services only, never exposed through the gateway
const router = Router();

router.post("/find-captains", handleFindCaptains);

export default router;
