import { Router } from "express";

import { getBalanceController, transferController } from "../controllers/walletController.js";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const walletRouter = Router();

walletRouter.use(requireAuth);
walletRouter.get("/balance", asyncHandler(getBalanceController));
walletRouter.get("/transactions", asyncHandler(getBalanceController));
walletRouter.post("/transfer", asyncHandler(transferController));
