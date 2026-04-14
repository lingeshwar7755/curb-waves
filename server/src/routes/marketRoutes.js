import { Router } from "express";

import {
  buyWordController,
  getWordController,
  listWordsController,
  sellWordController,
} from "../controllers/marketController.js";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const marketRouter = Router();

marketRouter.use(requireAuth);
marketRouter.get("/words", asyncHandler(listWordsController));
marketRouter.get("/words/:id", asyncHandler(getWordController));
marketRouter.post("/buy", asyncHandler(buyWordController));
marketRouter.post("/sell", asyncHandler(sellWordController));
