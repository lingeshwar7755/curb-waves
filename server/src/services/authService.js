import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import { env } from "../config/env.js";
import { Transaction } from "../models/Transaction.js";
import { User } from "../models/User.js";
import { createError } from "../utils/createError.js";

function createToken(user) {
  return jwt.sign({ userId: user._id.toString() }, env.jwtSecret, { expiresIn: "7d" });
}

function toPublicUser(user) {
  return {
    id: user._id.toString(),
    email: user.email,
    displayName: user.displayName,
    avatarSeed: user.avatarSeed,
    wordCoinsBalance: user.wordCoinsBalance,
    achievements: user.achievements,
    createdAt: user.createdAt,
  };
}

export async function signup({ email, password, displayName }) {
  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    throw createError(409, "Email already in use");
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({
    email,
    passwordHash,
    displayName,
    avatarSeed: displayName.toLowerCase().replace(/\s+/g, "-"),
    wordCoinsBalance: env.starterCoins,
  });

  await Transaction.create({
    userId: user._id,
    type: "starter_bonus",
    amount: env.starterCoins,
    balanceBefore: 0,
    balanceAfter: env.starterCoins,
    metadata: { reason: "Welcome to CurbWave" },
  });

  return { token: createToken(user), user: toPublicUser(user) };
}

export async function login({ email, password }) {
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    throw createError(401, "Invalid email or password");
  }

  const matches = await bcrypt.compare(password, user.passwordHash);
  if (!matches) {
    throw createError(401, "Invalid email or password");
  }

  return { token: createToken(user), user: toPublicUser(user) };
}

export function getSessionUser(user) {
  return toPublicUser(user);
}
