import { Router } from "express";

import { portfolioController, profileController } from "../controllers/profileController.js";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const profileRouter = Router();

profileRouter.use(requireAuth);
profileRouter.get("/me", asyncHandler(profileController));
profileRouter.get("/portfolio", asyncHandler(portfolioController));
