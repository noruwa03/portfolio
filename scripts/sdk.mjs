#!/usr/bin/env node
/**
 * Keeps the three packages the site is built on current: the two Maildeno SDKs and @buildcanvas/editor.
 *
 *   npm run sdk:check     installed vs. latest on npm
 *   npm run sdk:update    install the latest of all three, then refresh the data the site derives from them
 *
 * Nothing else needs editing afterwards: the version numbers, the dialect matrix, the size budgets, the
 * accessibility counts and the BuildCanvas component counts on the page are all read from the installed packages
 * (scripts/sync-maildeno-data.mjs and scripts/sync-buildcanvas-data.mjs).
 */
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const PACKAGES = ["@maildeno/editor", "@maildeno/renderer", "@buildcanvas/editor"];

// One command string (not an argument list) so it behaves the same under sh and cmd.exe.
const run = (command, options = {}) => spawnSync(command, { cwd: root, shell: true, encoding: "utf8", ...options });

function installed(name) {
  try {
    return JSON.parse(readFileSync(join(root, "node_modules", name, "package.json"), "utf8")).version;
  } catch {
    return null;
  }
}

function latest(name) {
  const result = run(`npm view ${name} version`);
  return result.status === 0 ? result.stdout.trim().split("\n").pop() || null : null;
}

function check() {
  let behind = 0;
  for (const name of PACKAGES) {
    const have = installed(name);
    const want = latest(name);
    let note = "could not reach the npm registry";
    if (want) note = have === want ? "up to date" : (behind++, `latest is ${want}`);
    console.log(`  ${name.padEnd(22)} ${(have ?? "not installed").padEnd(10)} ${note}`);
  }
  if (behind) console.log("\nRun  npm run sdk:update  to install the latest.");
}

function update() {
  const before = PACKAGES.map(installed);
  console.log("Installing the latest packages…\n");
  const install = run(`npm install ${PACKAGES.map((name) => `${name}@latest`).join(" ")}`, { stdio: "inherit" });
  if (install.status !== 0) process.exit(install.status ?? 1);

  console.log("");
  run("npm run sync", { stdio: "inherit" });

  console.log("");
  PACKAGES.forEach((name, i) => {
    const now = installed(name);
    console.log(`  ${name.padEnd(22)} ${before[i] ?? "—"} → ${now}${before[i] === now ? "  (already latest)" : ""}`);
  });
  console.log("\nWhat changed:  node_modules/@maildeno/editor/CHANGELOG.md  (BuildCanvas: its README on npm)");
  console.log("Then:          npm run typecheck && npm run dev");
}

const command = process.argv[2];
if (command === "check") check();
else if (command === "update") update();
else {
  console.error("Usage: node scripts/sdk.mjs check | update");
  process.exit(1);
}
