import { connectDatabase, disconnectDatabase } from "../config/db.js";
import { env } from "../config/env.js";
import { seedDatabase } from "./seedDatabase.js";

async function run() {
  await connectDatabase(env.mongoUri);
  await seedDatabase();
  await disconnectDatabase();
  console.log("Seeded CurbWave data.");
}

run().catch(async (error) => {
  console.error(error);
  await disconnectDatabase();
  process.exit(1);
});
