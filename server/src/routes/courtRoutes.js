import { Router } from "express";

import { listCourtCasesController, voteController } from "../controllers/courtController.js";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const courtRouter = Router();

courtRouter.use(requireAuth);
courtRouter.get("/cases", asyncHandler(listCourtCasesController));
courtRouter.post("/cases/:id/vote", asyncHandler(voteController));
