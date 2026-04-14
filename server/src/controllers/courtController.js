import { listCourtCases, voteOnCase } from "../services/courtService.js";
import { createError } from "../utils/createError.js";

export async function listCourtCasesController(_req, res) {
  const courtCases = await listCourtCases();
  res.json({ cases: courtCases });
}

export async function voteController(req, res) {
  if (!["save", "kill"].includes(req.body?.vote)) {
    throw createError(400, "vote must be either save or kill");
  }
  const courtCase = await voteOnCase({
    caseId: req.params.id,
    userId: req.user._id,
    vote: req.body.vote,
  });
  res.json({ case: courtCase });
}
