import mongoose from "mongoose";

const portfolioSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    wordId: { type: mongoose.Schema.Types.ObjectId, ref: "Word", required: true },
    quantity: { type: Number, required: true, default: 0 },
    avgBuyPrice: { type: Number, required: true, default: 0 },
  },
  { timestamps: true }
);

portfolioSchema.index({ userId: 1, wordId: 1 }, { unique: true });

export const Portfolio = mongoose.model("Portfolio", portfolioSchema);
