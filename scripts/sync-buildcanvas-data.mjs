#!/usr/bin/env node
/**
 * Reads facts straight out of the installed @buildcanvas/editor package so the portfolio never drifts from the
 * real thing: the version, how many components / packs / templates / starter scenes it ships, how big each entry
 * point is on disk (raw and gzipped), and how big the Benin house starter scene is.
 * Output: app/data/buildcanvas/generated.json
 *
 * Runs automatically before `dev`, `build` and `generate` (via `npm run sync`). It never fails the build: if the
 * package is missing, has no dist/ (0.1.0 was published without one), or changes shape, the previously generated
 * file is kept.
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "app/data/buildcanvas/generated.json");
const pkgDir = join(root, "node_modules/@buildcanvas/editor");
const dist = join(pkgDir, "dist");
const previous = existsSync(out) ? JSON.parse(readFileSync(out, "utf8")) : null;

/** Every JS file an entry can pull in (static and dynamic relative imports), so "how big is this entry" is honest. */
function closure(entry) {
  const seen = new Map();
  const visit = (file) => {
    if (seen.has(file)) return;
    const path = join(dist, file);
    if (!existsSync(path)) return;
    const code = readFileSync(path);
    seen.set(file, code);
    const text = code.toString("utf8");
    for (const m of text.matchAll(/(?:from\s*|import\s*\(?\s*)["']\.\/([\w.-]+\.js)["']/g)) visit(m[1]);
  };
  visit(entry);
  const files = [...seen.values()];
  return {
    files: seen.size,
    bytes: files.reduce((n, b) => n + b.length, 0),
    gzip: files.reduce((n, b) => n + gzipSync(b, { level: 9 }).length, 0),
  };
}

try {
  const pkg = JSON.parse(readFileSync(join(pkgDir, "package.json"), "utf8"));
  if (!existsSync(join(dist, "headless.js"))) {
    throw new Error(`${pkg.name}@${pkg.version} has no dist/ folder. Publish a build (npm run build, then npm publish) and reinstall.`);
  }

  // The headless entry runs in Node with no DOM: it is enough to count what the editor ships.
  const headless = await import(pathToFileURL(join(dist, "headless.js")).href);
  headless.registerBuiltinPacks?.();
  const packs = headless.getPacks().map((p) => ({
    id: p.id,
    label: p.label,
    components: p.components.length,
    templates: (p.templates ?? []).length,
  }));
  const starters = headless.getStarters().map((s) => ({ id: s.id, label: s.label, group: s.group ?? "" }));
  // Every component's name, pack by pack: the scrolling band in the Engineering section.
  const componentLabels = headless.getPacks().flatMap((p) => p.components.map((c) => c.label));

  const houseId = "benin-modern-house";
  const house = headless.buildStarter(houseId);
  const houseJson = house ? Buffer.from(JSON.stringify(house)) : null;
  const houseSize = house
    ? {
        id: houseId,
        entities: house.entities.length,
        levels: (house.levels ?? house.settings?.levels ?? []).length,
        // The scene is one plain JSON file: this is what a visitor's browser would download for it.
        bytes: houseJson.length,
        gzip: gzipSync(houseJson, { level: 9 }).length,
      }
    : (previous?.house ?? null);

  const entries = [
    { id: "component", specifier: pkg.name, file: "index.js", peers: ["vue", "three"], ...closure("index.js") },
    { id: "element", specifier: `${pkg.name}/element`, file: "element.js", peers: ["vue", "three"], ...closure("element.js") },
    { id: "standalone", specifier: `${pkg.name}/standalone`, file: "standalone.js", peers: [], ...closure("standalone.js") },
    { id: "headless", specifier: `${pkg.name}/headless`, file: "headless.js", peers: ["vue", "three"], ...closure("headless.js") },
  ];

  const data = {
    package: {
      name: pkg.name,
      version: pkg.version,
      license: pkg.license,
      dependencies: Object.keys(pkg.dependencies ?? {}).length,
      peerDependencies: Object.keys(pkg.peerDependencies ?? {}).filter((n) => !n.startsWith("@types/")),
    },
    totals: {
      packs: packs.length,
      components: packs.reduce((n, p) => n + p.components, 0),
      templates: packs.reduce((n, p) => n + p.templates, 0),
      starters: starters.length,
    },
    packs,
    starters,
    componentLabels,
    house: houseSize,
    entries,
  };

  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, JSON.stringify(data, null, 2) + "\n");
  const t = data.totals;
  console.log(`[buildcanvas] ${pkg.name} ${pkg.version} · ${t.components} components / ${t.packs} packs / ${t.templates} templates / ${t.starters} starter scenes`);
} catch (err) {
  console.warn("[buildcanvas] could not refresh generated data, keeping the previous file:", err?.message ?? err);
}
