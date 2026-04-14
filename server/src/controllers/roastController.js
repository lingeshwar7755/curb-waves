import { analyzeRoast } from "../services/roastService.js";
import { createError } from "../utils/createError.js";

export async function roastController(req, res) {
  if (!req.body?.inputText || String(req.body.inputText).length < 4 || String(req.body.inputText).length > 280) {
    throw createError(400, "inputText must be between 4 and 280 characters");
  }
  const roast = await analyzeRoast({ userId: req.user._id, ...req.body });
  res.json({ roast });
}
