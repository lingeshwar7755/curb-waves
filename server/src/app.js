import cors from "cors";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";

import { env } from "./config/env.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { authRouter } from "./routes/authRoutes.js";
import { courtRouter } from "./routes/courtRoutes.js";
import { marketRouter } from "./routes/marketRoutes.js";
import { profileRouter } from "./routes/profileRoutes.js";
import { roastRouter } from "./routes/roastRoutes.js";
import { walletRouter } from "./routes/walletRoutes.js";

// Allow comma-separated origins in CLIENT_ORIGIN env var
function parseOrigins(raw) {
  if (!raw) return [];
  return raw.split(",").map((s) => s.trim());
}

export function createApp() {
  const app = express();

  const allowedOrigins = parseOrigins(env.clientOrigin);

  app.use(
    cors({
      origin: (origin, cb) => {
        // Allow requests with no origin (e.g. curl, Postman, same-origin)
        if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
        cb(new Error(`CORS: origin ${origin} not allowed`));
      },
      credentials: true,
    })
  );
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  console.log(`[App Init] Mounting routers: auth=${!!authRouter}, market=${!!marketRouter}`);

  app.use("/auth", authRouter);
  app.use("/market", marketRouter);
  app.use("/wallet", walletRouter);
  app.use("/court", courtRouter);
  app.use("/roast", roastRouter);
  app.use("/profile", profileRouter);

  // In production, serve React client build.
  // MUST be registered before notFoundHandler so client-side
  // routes (e.g. /market, /wallet) don't 404.
  // In production, serve React client build if NOT on Vercel.
  // In Vercel, static serving and catch-all are handled by vercel.json.
  if (env.nodeEnv === "production" && !process.env.VERCEL) {
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = path.dirname(__filename);
    const clientPath = path.join(__dirname, "../../client/dist");

    app.use(express.static(clientPath));
    // Catch-all: every non-API path returns index.html for React Router
    app.get(/^(?!\/auth|\/market|\/wallet|\/court|\/roast|\/profile|\/health)/, (_req, res) => {
      res.sendFile(path.join(clientPath, "index.html"));
    });
  }

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
