import { BridgeError } from "./bridge.mjs";
import { connect } from "./client.mjs";

/** Our own messages are safe to log. A database or network error can quote data or a host, so only its code is. */
const safeMessage = (err) => {
  if (err instanceof BridgeError) return err.message;
  if (err.code || err.name !== "Error") return `technical error ${err.code ?? err.name}`;
  return err.message;
};

/** Runs one job on the loader's own limited login and logs its counts, one line per topic. */
export async function runJob(name, work, { open = () => connect("DATABASE_URL_INGEST"), log = console.log } = {}) {
  let db;
  try {
    db = await open();
    const result = await work(db);
    const { kind, passed, skipped, ...topics } = result;
    log(`${name}: ${skipped ? `NOTHING TO DO (${skipped})` : passed ? "PASS" : "FAIL"}`);
    for (const [topic, value] of Object.entries(topics)) log(`${name} · ${topic}: ${JSON.stringify(value)}`);
    return result;
  } catch (err) {
    log(`${name}: STOPPED (${safeMessage(err)})`);
    throw new Error(`${name} stopped`); // Vercel marks the run as failed; the line above is the only detail
  } finally {
    await db?.end().catch(() => {});
  }
}
