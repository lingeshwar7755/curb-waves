import request from "supertest";
import { MongoMemoryServer } from "mongodb-memory-server";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { createApp } from "../src/app.js";
import { connectDatabase, disconnectDatabase } from "../src/config/db.js";
import { CourtCase } from "../src/models/CourtCase.js";
import { Portfolio } from "../src/models/Portfolio.js";
import { User } from "../src/models/User.js";
import { Word } from "../src/models/Word.js";
import { seedDatabase } from "../src/seed/seedDatabase.js";

let mongoServer;
let app;

async function signupAndLogin(email) {
  const signupResponse = await request(app).post("/auth/signup").send({
    email,
    password: "password123",
    displayName: "Test Player",
  });

  return signupResponse.body.token;
}

describe("CurbWave API", () => {
  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await connectDatabase(mongoServer.getUri());
    app = createApp();
  }, 5 * 60_000); // 5 min: first run downloads the MongoDB binary (~772MB)

  beforeEach(async () => {
    await seedDatabase();
  });

  afterAll(async () => {
    await disconnectDatabase();
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  it("signs up and logs in a user", async () => {
    const signupResponse = await request(app).post("/auth/signup").send({
      email: "new@curbwave.com",
      password: "password123",
      displayName: "New User",
    });

    expect(signupResponse.status).toBe(201);
    expect(signupResponse.body.user.wordCoinsBalance).toBe(10000);

    const loginResponse = await request(app).post("/auth/login").send({
      email: "new@curbwave.com",
      password: "password123",
    });

    expect(loginResponse.status).toBe(200);
    expect(loginResponse.body.token).toBeTruthy();
  });

  it("buys a word and updates portfolio and price", async () => {
    const token = await signupAndLogin("buyer@curbwave.com");
    const word = await Word.findOne({ term: "Rizz" });

    const response = await request(app)
      .post("/market/buy")
      .set("Authorization", `Bearer ${token}`)
      .send({ wordId: word._id.toString(), quantity: 2 });

    expect(response.status).toBe(200);

    const updatedWord = await Word.findById(word._id);
    const updatedUser = await User.findOne({ email: "buyer@curbwave.com" });
    const holding = await Portfolio.findOne({ userId: updatedUser._id, wordId: word._id });

    expect(updatedUser.wordCoinsBalance).toBe(10000 - word.currentPrice * 2);
    expect(updatedWord.currentPrice).toBeGreaterThan(word.currentPrice);
    expect(holding.quantity).toBe(2);
  });

  it("rejects selling more than you own", async () => {
    const token = await signupAndLogin("seller@curbwave.com");
    const word = await Word.findOne({ term: "Rizz" });

    const response = await request(app)
      .post("/market/sell")
      .set("Authorization", `Bearer ${token}`)
      .send({ wordId: word._id.toString(), quantity: 1 });

    expect(response.status).toBe(404);
  });

  it("enforces one vote per user and applies a verdict", async () => {
    const tokenOne = await signupAndLogin("jury1@curbwave.com");
    const tokenTwo = await signupAndLogin("jury2@curbwave.com");
    const tokenThree = await signupAndLogin("jury3@curbwave.com");
    const tokenFour = await signupAndLogin("jury4@curbwave.com");
    const tokenFive = await signupAndLogin("jury5@curbwave.com");
    const caseDoc = await CourtCase.findOne().sort({ createdAt: 1 });

    for (const token of [tokenOne, tokenTwo, tokenThree, tokenFour, tokenFive]) {
      await request(app)
        .post(`/court/cases/${caseDoc._id.toString()}/vote`)
        .set("Authorization", `Bearer ${token}`)
        .send({ vote: "kill" });
    }

    const duplicateVote = await request(app)
      .post(`/court/cases/${caseDoc._id.toString()}/vote`)
      .set("Authorization", `Bearer ${tokenOne}`)
      .send({ vote: "save" });

    expect(duplicateVote.status).toBe(400);

    const updatedCase = await CourtCase.findById(caseDoc._id);
    const linkedWord = await Word.findById(updatedCase.wordId);

    expect(updatedCase.verdict).toBe("killed");
    expect(linkedWord.isDead).toBe(true);
  });

  it("analyzes roast text and lowers affected word prices", async () => {
    const token = await signupAndLogin("roaster@curbwave.com");
    const word = await Word.findOne({ term: "Rizz" });

    const response = await request(app)
      .post("/roast/analyze")
      .set("Authorization", `Bearer ${token}`)
      .send({ inputText: "Rizz rizz literally really just vibes." });

    expect(response.status).toBe(200);
    expect(response.body.roast.suggestions.length).toBeGreaterThan(0);

    const updatedWord = await Word.findById(word._id);
    expect(updatedWord.currentPrice).toBeLessThan(word.currentPrice);
  });
});
