import pg from "pg";

/** Connection strings come from the environment only. Never log them. */
export async function connect(envName = "DATABASE_URL_MIGRATE") {
  const connectionString = process.env[envName];
  if (!connectionString) throw new Error(`${envName} is not set`);
  const client = new pg.Client({ connectionString });
  await client.connect();
  return client;
}

export async function inTransaction(db, fn) {
  await db.query("begin");
  try {
    const out = await fn();
    await db.query("commit");
    return out;
  } catch (err) {
    await db.query("rollback");
    throw err;
  }
}
