import dotenv from "dotenv";

dotenv.config();

export const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT || 4000),
  mongoUri: process.env.MONGO_URI || "mongodb://127.0.0.1:27017/curbwave",
  jwtSecret: process.env.JWT_SECRET || "curbwave-dev-secret",
  clientOrigin: process.env.CLIENT_ORIGIN || "http://localhost:5173,http://localhost:5174,http://localhost:5175,http://localhost:5176,https://curbwave.vercel.app",
  starterCoins: Number(process.env.STARTER_COINS || 10000),
};
