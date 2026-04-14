import bcrypt from "bcryptjs";

import { env } from "../config/env.js";
import { CourtCase } from "../models/CourtCase.js";
import { Portfolio } from "../models/Portfolio.js";
import { Transaction } from "../models/Transaction.js";
import { User } from "../models/User.js";
import { Word } from "../models/Word.js";
import { demoUsers, wordSeeds } from "./data.js";

export async function seedDatabase() {
  await Promise.all([
    CourtCase.deleteMany({}),
    Portfolio.deleteMany({}),
    Transaction.deleteMany({}),
    User.deleteMany({}),
    Word.deleteMany({}),
  ]);

  const words = await Word.insertMany(wordSeeds);

  const users = [];
  for (const seed of demoUsers) {
    const passwordHash = await bcrypt.hash(seed.password, 10);
    users.push(
      await User.create({
        email: seed.email,
        passwordHash,
        displayName: seed.displayName,
        avatarSeed: seed.displayName.toLowerCase().replace(/\s+/g, "-"),
        wordCoinsBalance: env.starterCoins,
      })
    );
  }

  await Transaction.insertMany(
    users.map((user) => ({
      userId: user._id,
      type: "starter_bonus",
      amount: env.starterCoins,
      balanceBefore: 0,
      balanceAfter: env.starterCoins,
      metadata: { reason: "Seed starter balance" },
    }))
  );

  const demoUser = users[1];
  const featuredWord = words[0];

  await Portfolio.create({
    userId: demoUser._id,
    wordId: featuredWord._id,
    quantity: 8,
    avgBuyPrice: 121,
  });

  demoUser.wordCoinsBalance -= 968;
  await demoUser.save();

  await Transaction.create({
    userId: demoUser._id,
    type: "buy",
    amount: 968,
    wordId: featuredWord._id,
    quantity: 8,
    balanceBefore: env.starterCoins,
    balanceAfter: demoUser.wordCoinsBalance,
    metadata: { pricePerUnit: 121, term: featuredWord.term },
  });

  await CourtCase.insertMany([
    {
      wordId: words.find((word) => word.term === "Lit")._id,
      endAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    },
    {
      wordId: words.find((word) => word.term === "Yeet")._id,
      endAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    },
  ]);

  return { users, words };
}
