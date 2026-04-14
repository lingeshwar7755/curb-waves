import { createApp } from "../server/src/app.js";
import { connectDatabase } from "../server/src/config/db.js";
import { env } from "../server/src/config/env.js";
import { CourtCase } from "../server/src/models/CourtCase.js";
import { User } from "../server/src/models/User.js";
import { seedDatabase } from "../server/src/seed/seedDatabase.js";

const app = createApp();

let bootstrapPromise;

async function bootstrap() {
  if (!bootstrapPromise) {
    bootstrapPromise = (async () => {
      await connectDatabase(env.mongoUri);

      const [userCount, caseCount] = await Promise.all([
        User.countDocuments(),
        CourtCase.countDocuments(),
      ]);

      if (userCount === 0 || caseCount === 0) {
        await seedDatabase();
      }
    })();
  }

  return bootstrapPromise;
}

export default async function handler(req, res) {
  await bootstrap();
  
  const originalUrl = req.url;
  // Ensure we only strip the /api prefix from the start of the path
  // Handle cases where Vercel might pass a full URL or just a path
  if (req.url.startsWith("/api/")) {
    req.url = req.url.substring(4);
  } else if (req.url === "/api") {
    req.url = "/";
  }
  
  console.log(`[Vercel Handler] ${req.method} ${originalUrl} -> ${req.url}`);
  
  return app(req, res);
}
