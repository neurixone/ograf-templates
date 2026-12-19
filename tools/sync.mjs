// Copies tools/src/nx-graphic.mjs into every graphic's lib folder.
// With --check, fails if any copy is out of date (used in CI).
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";

const check = process.argv.includes("--check");
const source = readFileSync("tools/src/nx-graphic.mjs", "utf8");
let stale = 0;
const names = readdirSync("graphics").filter((n) => !n.includes("."));
const index = JSON.stringify(
  names.map((name) => ({ name, manifest: readdirSync(join("graphics", name)).find((f) => f.endsWith(".ograf.json")) })),
  null,
  2
) + "\n";
const indexPath = join("graphics", "index.json");
if ((existsSync(indexPath) ? readFileSync(indexPath, "utf8") : "") !== index) {
  if (check) { console.error("Out of date: graphics/index.json. Run npm run sync."); stale++; }
  else { writeFileSync(indexPath, index); console.log("Updated graphics/index.json"); }
}
for (const name of names) {
  const target = join("graphics", name, "lib", "nx-graphic.mjs");
  const current = existsSync(target) ? readFileSync(target, "utf8") : "";
  if (current === source) continue;
  if (check) {
    console.error(`Out of date: ${target}. Run npm run sync.`);
    stale++;
  } else {
    writeFileSync(target, source);
    console.log(`Updated ${target}`);
  }
}
process.exit(stale ? 1 : 0);
