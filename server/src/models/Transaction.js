import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: {
      type: String,
      enum: ["buy", "sell", "transfer_in", "transfer_out", "starter_bonus", "court", "roast"],
      required: true,
    },
    amount: { type: Number, required: true },
    wordId: { type: mongoose.Schema.Types.ObjectId, ref: "Word", default: null },
    quantity: { type: Number, default: 0 },
    balanceBefore: { type: Number, required: true },
    balanceAfter: { type: Number, required: true },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const Transaction = mongoose.model("Transaction", transactionSchema);
