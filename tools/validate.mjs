// Validates every *.ograf.json manifest against the official EBU OGraf v1 JSON schemas
// (vendored in tools/schemas, MIT License, European Broadcasting Union).
import Ajv2020 from "ajv/dist/2020.js";
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, relative } from "node:path";

function walk(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) walk(path, out);
    else out.push(path);
  }
  return out;
}

const ajv = new Ajv2020({ strict: false, allErrors: true });
for (const file of walk("tools/schemas").filter((f) => f.endsWith(".json"))) {
  ajv.addSchema(JSON.parse(readFileSync(file, "utf8")));
}
const validate = ajv.getSchema("https://ograf.ebu.io/v1/specification/json-schemas/graphics/schema.json");

let failures = 0;
const manifests = walk("graphics").filter((f) => f.endsWith(".ograf.json"));
for (const file of manifests) {
  const manifest = JSON.parse(readFileSync(file, "utf8"));
  const dir = file.slice(0, file.lastIndexOf("/"));
  const problems = [];
  if (!validate(manifest)) problems.push(...validate.errors.map((e) => `${e.instancePath || "/"} ${e.message}`));
  if (!existsSync(join(dir, manifest.main))) problems.push(`main file "${manifest.main}" not found`);
  for (const t of manifest.thumbnails || []) if (!existsSync(join(dir, t.file))) problems.push(`thumbnail "${t.file}" not found`);
  if (!/^com\.neurixone\./.test(manifest.id)) problems.push(`id must start with com.neurixone.`);
  if (problems.length) {
    failures++;
    console.error(`FAIL ${relative(".", file)}\n  ${problems.join("\n  ")}`);
  } else {
    console.log(`ok   ${relative(".", file)}`);
  }
}
console.log(`\n${manifests.length - failures} of ${manifests.length} manifests valid`);
process.exit(failures ? 1 : 0);
