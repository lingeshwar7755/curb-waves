import { Portfolio } from "../models/Portfolio.js";

export async function profileController(req, res) {
  res.json({
    profile: {
      id: req.user._id,
      email: req.user.email,
      displayName: req.user.displayName,
      avatarSeed: req.user.avatarSeed,
      wordCoinsBalance: req.user.wordCoinsBalance,
      achievements: req.user.achievements,
      createdAt: req.user.createdAt,
    },
  });
}

export async function portfolioController(req, res) {
  const holdings = await Portfolio.find({ userId: req.user._id }).populate("wordId").sort({ updatedAt: -1 });
  res.json({ holdings });
}
