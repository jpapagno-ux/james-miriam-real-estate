// Copies the map library's worker into public/ so the browser loads it from this site.
// Runs before every build and dev start, so the worker always matches the installed version.
import { copyFileSync, mkdirSync } from "node:fs";

mkdirSync("public/vendor", { recursive: true });
copyFileSync("node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs", "public/vendor/maplibre-gl-worker.mjs");
