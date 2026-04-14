import { CourtCase } from "../models/CourtCase.js";
import { Word } from "../models/Word.js";
import { createError } from "../utils/createError.js";

async function applyVerdict(caseDoc) {
  if (caseDoc.verdict !== "pending" || caseDoc.status !== "open") {
    return caseDoc;
  }

  const shouldClose = new Date(caseDoc.endAt) <= new Date() || caseDoc.saveVotes + caseDoc.killVotes >= 5;
  if (!shouldClose) {
    return caseDoc;
  }

  const word = await Word.findById(caseDoc.wordId);
  if (!word) {
    throw createError(404, "Linked word not found");
  }

  if (caseDoc.killVotes > caseDoc.saveVotes) {
    caseDoc.verdict = "killed";
    word.isDead = true;
    word.status = "dead";
    word.currentPrice = 0;
  } else {
    caseDoc.verdict = "saved";
    word.isDead = false;
    word.status = "active";
    word.currentPrice = Math.max(10, word.currentPrice + 20);
    word.priceChange24h += 20;
  }

  caseDoc.status = "closed";
  caseDoc.verdictAppliedAt = new Date();

  await Promise.all([caseDoc.save(), word.save()]);
  return caseDoc;
}

export async function listCourtCases() {
  const cases = await CourtCase.find()
    .populate("wordId")
    .sort({ status: 1, endAt: 1, createdAt: -1 });

  for (const caseDoc of cases) {
    await applyVerdict(caseDoc);
  }

  return CourtCase.find().populate("wordId").sort({ status: 1, endAt: 1, createdAt: -1 });
}

export async function voteOnCase({ caseId, userId, vote }) {
  const caseDoc = await CourtCase.findById(caseId).populate("wordId");
  if (!caseDoc) {
    throw createError(404, "Court case not found");
  }
  if (caseDoc.status !== "open") {
    throw createError(400, "Voting is closed for this case");
  }

  const hasVoted = caseDoc.votes.some((entry) => entry.userId.toString() === userId.toString());
  if (hasVoted) {
    throw createError(400, "You already voted on this case");
  }

  caseDoc.votes.push({ userId, vote });
  if (vote === "save") {
    caseDoc.saveVotes += 1;
  } else {
    caseDoc.killVotes += 1;
  }
  await caseDoc.save();
  await applyVerdict(caseDoc);

  return CourtCase.findById(caseId).populate("wordId");
}
