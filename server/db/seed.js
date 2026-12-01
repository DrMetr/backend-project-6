import { createDb, closeDb } from "./index.js";
import { seed, reset } from "drizzle-seed";
import * as schema from "./schema.js";

async function main() {
  const db = createDb("development");
  await reset(db, { users: schema.users });
}

main().catch(console.error);
