#!/usr/bin/env node
/**
 * Reads facts straight out of the installed @maildeno packages so the portfolio never drifts from the
 * real thing: versions, on-disk bundle sizes + CI budgets, the ESP operator-support matrix and the
 * accessibility rule catalogue, plus the merge tags the starter template uses (read from the template file).
 * Output: app/data/maildeno/generated.json
 *
 * Runs automatically before `dev`, `build` and `generate`. It never fails the build: if a bundle's
 * internals change shape, the previously generated file is kept.
 */
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "app/data/maildeno/generated.json");
const read = (p) => readFileSync(join(root, p), "utf8");
const previous = existsSync(out) ? JSON.parse(readFileSync(out, "utf8")) : null;

function kb(str) {
  const m = /^([\d.]+)\s*(KB|MB|B)$/i.exec(String(str).trim());
  if (!m) return null;
  const n = parseFloat(m[1]);
  return Math.round(n * { b: 1, kb: 1024, mb: 1024 * 1024 }[m[2].toLowerCase()]);
}

try {
  const editorPkg = JSON.parse(read("node_modules/@maildeno/editor/package.json"));
  const rendererPkg = JSON.parse(read("node_modules/@maildeno/renderer/package.json"));

  // 1) CI budgets vs. what is on disk
  const budgets = (rendererPkg["size-limit"] || []).map((b) => {
    const file = join(root, "node_modules/@maildeno/renderer", b.path);
    return {
      name: b.name,
      file: b.path.replace(/^dist\//, ""),
      bytes: existsSync(file) ? statSync(file).size : null,
      limitBytes: kb(b.limit),
      limit: b.limit,
    };
  });

  // 2) Editor internals: ESP matrix + accessibility rules
  const dist = join(root, "node_modules/@maildeno/editor/dist");
  const chunks = readdirSync(dist).filter((f) => f.endsWith(".js")).map((f) => [f, readFileSync(join(dist, f), "utf8")]);

  let espMatrix = previous?.espMatrix ?? [];
  const mSrc = chunks.find(([, s]) => s.includes('syntax: "handlebars"') && s.includes("starts_with:"));
  if (mSrc) {
    const s = mSrc[1];
    const rowRe = /\{\s*syntax:\s*"([a-z_]+)",\s*label:\s*"([^"]+)",\s*eq:\s*"(\w+)",\s*neq:\s*"(\w+)",\s*contains:\s*"(\w+)",\s*not_contains:\s*"(\w+)",\s*starts_with:\s*"(\w+)",\s*ends_with:\s*"(\w+)",\s*in:\s*"(\w+)",\s*not_in:\s*"(\w+)",\s*numeric:\s*"(\w+)",\s*is_empty:\s*"(\w+)",\s*date:\s*"(\w+)"\s*\}/g;
    const groups = {};
    for (const m of s.matchAll(/([a-z_]+):\s*\{\s*label:\s*"([^"]+)",\s*group:\s*"([a-z]+)"/g)) groups[m[1]] = { label: m[2], group: m[3] };
    const rows = [...s.matchAll(rowRe)].map((m) => ({
      id: m[1], label: groups[m[1]]?.label ?? m[2], group: groups[m[1]]?.group ?? "custom",
      ops: { eq: m[3], neq: m[4], contains: m[5], not_contains: m[6], starts_with: m[7], ends_with: m[8], in: m[9], not_in: m[10], numeric: m[11], is_empty: m[12], date: m[13] },
    }));
    if (rows.length >= 10) espMatrix = rows;
  }

  let a11yRules = previous?.a11yRules ?? [];
  const hSrc = chunks.find(([, s]) => s.includes("IMG_ALT_MISSING"));
  if (hSrc) {
    const ruleRe = /\{\s*id:\s*"([A-Z0-9_]+)",\s*name:\s*"([^"]+)",\s*severity:\s*"(\w+)",\s*info:\s*(?:"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)')/g;
    const rules = [...hSrc[1].matchAll(ruleRe)].map((m) => {
      const info = (m[4] ?? m[5] ?? "").replace(/\\(["'])/g, "$1");
      const wcag = /WCAG\s+(\d\.\d\.\d+)(?:\s*\(Level\s+(A{1,3})\))?/.exec(info);
      return { id: m[1], name: m[2], severity: m[3], criterion: wcag?.[1] ?? null, level: wcag?.[2] ?? null, info };
    });
    if (rules.length >= 10) a11yRules = rules;
  }

  // 3) The merge tags the starter template uses, in reading order (so the preview form is laid out before the editor loads)
  const starterText = readFileSync(join(root, "app/data/maildeno/starter-template.json"), "utf8");
  const starterTags = [...new Set([...starterText.matchAll(/\{\{\s*([A-Za-z_][\w.-]*)\s*\}\}/g)].map((m) => m[1]))];

  const data = {
    packages: {
      editor: { name: editorPkg.name, version: editorPkg.version, license: editorPkg.license, dependencies: Object.keys(editorPkg.dependencies ?? {}).length },
      renderer: { name: rendererPkg.name, version: rendererPkg.version, license: rendererPkg.license, dependencies: Object.keys(rendererPkg.dependencies ?? {}).length },
    },
    budgets,
    espMatrix,
    a11yRules,
    starterTags,
  };
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, JSON.stringify(data, null, 2) + "\n");
  const criteria = new Set(a11yRules.map((r) => r.criterion).filter(Boolean));
  console.log(`[maildeno] editor ${editorPkg.version} · renderer ${rendererPkg.version} · ${espMatrix.length} ESP dialects · ${a11yRules.length} a11y rules / ${criteria.size} WCAG criteria · ${budgets.length} budgets`);
} catch (err) {
  console.warn("[maildeno] could not refresh generated data, keeping the previous file:", err?.message ?? err);
}
