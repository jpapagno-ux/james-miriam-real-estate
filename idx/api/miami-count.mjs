import { handleSchedule } from "@vercel/schedules";
import { runJob } from "../lib/job.mjs";
import { bridgeFromEnv, countMiami } from "../lib/miami.mjs";

export const POST = handleSchedule(async () => {
  await runJob("miami-count", (db) => countMiami(db, bridgeFromEnv()));
});
