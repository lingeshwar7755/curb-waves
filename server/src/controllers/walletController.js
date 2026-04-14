import { getWalletBalance, transferCoins } from "../services/walletService.js";
import { createError } from "../utils/createError.js";

function validateTransfer(body) {
  if (!body?.recipientEmail || !String(body.recipientEmail).includes("@")) {
    throw createError(400, "Valid recipient email is required");
  }
  if (!Number.isInteger(body?.amount) || body.amount <= 0) {
    throw createError(400, "amount must be a positive integer");
  }
}

export async function getBalanceController(req, res) {
  const result = await getWalletBalance(req.user._id);
  res.json(result);
}

export async function transferController(req, res) {
  validateTransfer(req.body);
  const result = await transferCoins({ fromUserId: req.user._id, ...req.body });
  res.json(result);
}
