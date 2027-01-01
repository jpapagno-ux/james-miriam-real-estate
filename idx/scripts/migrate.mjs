import { connect } from "../lib/client.mjs";
import { migrate } from "../lib/migrate.mjs";

const db = await connect("DATABASE_URL_MIGRATE");
try {
  const applied = await migrate(db);
  console.log(applied.length ? `Applied: ${applied.join(", ")}` : "Already up to date.");
} finally {
  await db.end();
}
