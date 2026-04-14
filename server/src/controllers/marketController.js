import { buyWord, getWord, listWords, sellWord } from "../services/marketService.js";
import { createError } from "../utils/createError.js";

function validateTrade(body) {
  if (!body?.wordId) {
    throw createError(400, "wordId is required");
  }
  if (!Number.isInteger(body?.quantity) || body.quantity <= 0) {
    throw createError(400, "quantity must be a positive integer");
  }
}

export async function listWordsController(_req, res) {
  const result = await listWords();
  res.json(result);
}

export async function getWordController(req, res) {
  const word = await getWord(req.params.id);
  res.json({ word });
}

export async function buyWordController(req, res) {
  validateTrade(req.body);
  const result = await buyWord({ userId: req.user._id, ...req.body });
  res.json(result);
}

export async function sellWordController(req, res) {
  validateTrade(req.body);
  const result = await sellWord({ userId: req.user._id, ...req.body });
  res.json(result);
}
