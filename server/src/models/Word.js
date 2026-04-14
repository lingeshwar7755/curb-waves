import mongoose from "mongoose";

const wordSchema = new mongoose.Schema(
  {
    term: { type: String, required: true, unique: true, trim: true },
    definition: { type: String, required: true },
    category: { type: String, default: "slang" },
    status: { type: String, default: "active" },
    currentPrice: { type: Number, required: true },
    priceChange24h: { type: Number, default: 0 },
    trendScore: { type: Number, default: 0 },
    roastPenaltyScore: { type: Number, default: 0 },
    isDead: { type: Boolean, default: false },
    resurrectionCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Word = mongoose.model("Word", wordSchema);
