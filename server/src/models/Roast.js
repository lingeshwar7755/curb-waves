import mongoose from "mongoose";

const roastSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    inputText: { type: String, required: true },
    flaggedTerms: { type: [String], default: [] },
    score: { type: Number, required: true },
    suggestions: { type: [String], default: [] },
    marketImpact: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const Roast = mongoose.model("Roast", roastSchema);
