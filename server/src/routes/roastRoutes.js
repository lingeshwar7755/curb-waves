import { Router } from "express";

import { roastController } from "../controllers/roastController.js";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const roastRouter = Router();

roastRouter.use(requireAuth);
roastRouter.post("/analyze", asyncHandler(roastController));
