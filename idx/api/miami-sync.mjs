import { handleSchedule } from "@vercel/schedules";
import { runJob } from "../lib/job.mjs";
import { bridgeFromEnv, syncMiami } from "../lib/miami.mjs";

export const POST = handleSchedule(async () => {
  await runJob("miami-sync", (db) => syncMiami(db, bridgeFromEnv));
});
