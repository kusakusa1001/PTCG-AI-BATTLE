import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = path.resolve(".");
const required = [
  "package.json",
  "pnpm-workspace.yaml",
  "packages/sim-core/src/index.ts",
  "packages/agents/src/index.ts",
  "packages/match-server/src/index.ts",
  "packages/web-client/src/App.tsx",
  "docs/rules/engine-rule-spec.md",
  "README.md"
];

for (const file of required) {
  const full = path.join(root, file);
  if (!fs.existsSync(full)) {
    throw new Error(`Missing required file: ${file}`);
  }
}

await import(pathToFileURL(path.join(root, "packages/sim-core/src/index.ts")).href);
await import(pathToFileURL(path.join(root, "packages/agents/src/index.ts")).href);
await import(pathToFileURL(path.join(root, "packages/match-server/src/index.ts")).href);

console.log("Build check passed: core modules import and required files exist.");
