import { Portfolio } from "../models/Portfolio.js";
import { Transaction } from "../models/Transaction.js";
import { User } from "../models/User.js";
import { Word } from "../models/Word.js";
import { createError } from "../utils/createError.js";

function getPriceDelta(quantity, direction) {
  const magnitude = Math.max(1, Math.round(quantity * 2.75));
  return direction === "up" ? magnitude : -magnitude;
}

function roundPrice(value) {
  return Math.max(1, Math.round(value));
}

export async function listWords() {
  const words = await Word.find().sort({ currentPrice: -1, trendScore: -1, term: 1 });
  const topGainers = [...words]
    .sort((a, b) => b.priceChange24h - a.priceChange24h)
    .slice(0, 3);

  return { words, topGainers };
}

export async function getWord(wordId) {
  const word = await Word.findById(wordId);
  if (!word) {
    throw createError(404, "Word not found");
  }
  return word;
}

export async function buyWord({ userId, wordId, quantity }) {
  if (quantity <= 0) {
    throw createError(400, "Quantity must be greater than zero");
  }

  const [user, word] = await Promise.all([User.findById(userId), Word.findById(wordId)]);
  if (!user || !word) {
    throw createError(404, "User or word not found");
  }
  if (word.isDead) {
    throw createError(400, "Dead words cannot be traded until resurrected");
  }

  const totalCost = word.currentPrice * quantity;
  if (user.wordCoinsBalance < totalCost) {
    throw createError(400, "Insufficient WordCoins");
  }

  const balanceBefore = user.wordCoinsBalance;
  user.wordCoinsBalance -= totalCost;

  const portfolio = (await Portfolio.findOne({ userId, wordId })) || new Portfolio({ userId, wordId });
  const totalShares = portfolio.quantity + quantity;
  portfolio.avgBuyPrice =
    totalShares === 0
      ? 0
      : Math.round(((portfolio.avgBuyPrice * portfolio.quantity) + totalCost) / totalShares);
  portfolio.quantity = totalShares;

  const previousPrice = word.currentPrice;
  word.currentPrice = roundPrice(word.currentPrice + getPriceDelta(quantity, "up"));
  word.priceChange24h = word.currentPrice - previousPrice;
  word.trendScore += quantity;

  await Promise.all([
    user.save(),
    portfolio.save(),
    word.save(),
    Transaction.create({
      userId,
      type: "buy",
      amount: totalCost,
      wordId,
      quantity,
      balanceBefore,
      balanceAfter: user.wordCoinsBalance,
      metadata: { pricePerUnit: previousPrice, term: word.term },
    }),
  ]);

  return { user, portfolio, word };
}

export async function sellWord({ userId, wordId, quantity }) {
  if (quantity <= 0) {
    throw createError(400, "Quantity must be greater than zero");
  }

  const [user, word, portfolio] = await Promise.all([
    User.findById(userId),
    Word.findById(wordId),
    Portfolio.findOne({ userId, wordId }),
  ]);

  if (!user || !word || !portfolio) {
    throw createError(404, "Portfolio or word not found");
  }
  if (portfolio.quantity < quantity) {
    throw createError(400, "Not enough holdings to sell");
  }

  const proceeds = word.currentPrice * quantity;
  const balanceBefore = user.wordCoinsBalance;
  user.wordCoinsBalance += proceeds;

  portfolio.quantity -= quantity;
  if (portfolio.quantity === 0) {
    portfolio.avgBuyPrice = 0;
  }

  const previousPrice = word.currentPrice;
  word.currentPrice = roundPrice(word.currentPrice + getPriceDelta(quantity, "down"));
  word.priceChange24h = word.currentPrice - previousPrice;
  word.trendScore = Math.max(0, word.trendScore - quantity);

  await Promise.all([
    user.save(),
    portfolio.quantity > 0 ? portfolio.save() : Portfolio.deleteOne({ _id: portfolio._id }),
    word.save(),
    Transaction.create({
      userId,
      type: "sell",
      amount: proceeds,
      wordId,
      quantity,
      balanceBefore,
      balanceAfter: user.wordCoinsBalance,
      metadata: { pricePerUnit: previousPrice, term: word.term },
    }),
  ]);

  return { user, word };
}
