import { Transaction } from "../models/Transaction.js";
import { User } from "../models/User.js";
import { createError } from "../utils/createError.js";

export async function getWalletBalance(userId) {
  const user = await User.findById(userId);
  if (!user) {
    throw createError(404, "User not found");
  }

  const transactions = await Transaction.find({ userId }).sort({ createdAt: -1 }).limit(20);
  return { balance: user.wordCoinsBalance, transactions };
}

export async function transferCoins({ fromUserId, recipientEmail, amount }) {
  if (amount <= 0) {
    throw createError(400, "Transfer amount must be greater than zero");
  }

  const [sender, recipient] = await Promise.all([
    User.findById(fromUserId),
    User.findOne({ email: recipientEmail.toLowerCase() }),
  ]);

  if (!sender || !recipient) {
    throw createError(404, "Sender or recipient not found");
  }
  if (sender._id.equals(recipient._id)) {
    throw createError(400, "Cannot transfer to yourself");
  }
  if (sender.wordCoinsBalance < amount) {
    throw createError(400, "Insufficient WordCoins");
  }

  const senderBefore = sender.wordCoinsBalance;
  const recipientBefore = recipient.wordCoinsBalance;

  sender.wordCoinsBalance -= amount;
  recipient.wordCoinsBalance += amount;

  await Promise.all([
    sender.save(),
    recipient.save(),
    Transaction.create({
      userId: sender._id,
      type: "transfer_out",
      amount,
      balanceBefore: senderBefore,
      balanceAfter: sender.wordCoinsBalance,
      metadata: { recipientEmail: recipient.email },
    }),
    Transaction.create({
      userId: recipient._id,
      type: "transfer_in",
      amount,
      balanceBefore: recipientBefore,
      balanceAfter: recipient.wordCoinsBalance,
      metadata: { senderEmail: sender.email },
    }),
  ]);

  return { balance: sender.wordCoinsBalance };
}
