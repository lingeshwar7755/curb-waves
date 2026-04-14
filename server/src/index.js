import { createApp } from "./app.js";
import { connectDatabase } from "./config/db.js";
import { env } from "./config/env.js";
import { CourtCase } from "./models/CourtCase.js";
import { User } from "./models/User.js";
import { seedDatabase } from "./seed/seedDatabase.js";

async function start() {
  await connectDatabase(env.mongoUri);

  const userCount = await User.countDocuments();
  const caseCount = await CourtCase.countDocuments();
  if (userCount === 0 || caseCount === 0) {
    await seedDatabase();
  }

  const app = createApp();
  app.listen(env.port, () => {
    console.log(`CurbWave server listening on http://localhost:${env.port}`);
  });
}

start().catch((error) => {
  console.error(error);
  process.exit(1);
});
