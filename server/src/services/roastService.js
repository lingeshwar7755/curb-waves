import { Roast } from "../models/Roast.js";
import { Word } from "../models/Word.js";

const fillerTerms = ["literally", "basically", "just", "really", "actually", "thing", "stuff"];

export async function analyzeRoast({ userId, inputText }) {
  const normalized = inputText.toLowerCase();
  const tokens = normalized.match(/[a-z']+/g) || [];
  const repeated = tokens.filter((token, index) => token.length > 2 && tokens.indexOf(token) !== index);
  const fillerHits = tokens.filter((token) => fillerTerms.includes(token));

  const words = await Word.find();
  const slangHits = words
    .filter((word) => normalized.includes(word.term.toLowerCase()))
    .map((word) => word.term);

  let score = 100;
  score -= Math.min(30, fillerHits.length * 6);
  score -= Math.min(25, repeated.length * 4);
  score -= Math.min(20, slangHits.length * 3);
  if (tokens.length < 4) {
    score -= 10;
  }
  score = Math.max(25, score);

  const suggestions = [];
  if (fillerHits.length) {
    suggestions.push("Trim filler words so the sentence lands harder.");
  }
  if (repeated.length) {
    suggestions.push("Swap repeated words for sharper alternatives.");
  }
  if (slangHits.length > 2) {
    suggestions.push("Keep the slang punchy, but add one clearer phrase for balance.");
  }
  if (!suggestions.length) {
    suggestions.push("Strong energy. Tighten one phrase and this reads even cleaner.");
  }

  const impactedWords = [];
  for (const term of slangHits) {
    const word = words.find((entry) => entry.term.toLowerCase() === term.toLowerCase());
    if (!word) continue;
    word.roastPenaltyScore += 1;
    word.currentPrice = Math.max(1, word.currentPrice - 2);
    word.priceChange24h -= 2;
    await word.save();
    impactedWords.push({ term: word.term, delta: -2, penaltyScore: word.roastPenaltyScore });
  }

  const roast = await Roast.create({
    userId,
    inputText,
    flaggedTerms: slangHits,
    score,
    suggestions,
    marketImpact: { impactedWords, fillerHits, repeatedCount: repeated.length },
  });

  return roast;
}
