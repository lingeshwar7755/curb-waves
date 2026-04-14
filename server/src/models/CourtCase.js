import mongoose from "mongoose";

const voteSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    vote: { type: String, enum: ["save", "kill"], required: true },
  },
  { _id: false }
);

const courtCaseSchema = new mongoose.Schema(
  {
    wordId: { type: mongoose.Schema.Types.ObjectId, ref: "Word", required: true },
    status: { type: String, enum: ["open", "closed"], default: "open" },
    saveVotes: { type: Number, default: 0 },
    killVotes: { type: Number, default: 0 },
    votes: { type: [voteSchema], default: [] },
    startAt: { type: Date, default: Date.now },
    endAt: { type: Date, required: true },
    verdict: { type: String, enum: ["pending", "saved", "killed"], default: "pending" },
    verdictAppliedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const CourtCase = mongoose.model("CourtCase", courtCaseSchema);
