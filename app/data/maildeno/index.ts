import generated from "./generated.json";

/**
 * Facts read from the installed @maildeno packages by scripts/sync-maildeno-data.mjs
 * (versions, bundle sizes, CI budgets, ESP operator matrix, accessibility rules).
 */
export type Support = "native" | "helper" | "fallback" | "none";

export const operators = [
  { key: "eq", label: "equals" },
  { key: "neq", label: "not equals" },
  { key: "contains", label: "contains" },
  { key: "not_contains", label: "not contains" },
  { key: "starts_with", label: "starts with" },
  { key: "ends_with", label: "ends with" },
  { key: "in", label: "in list" },
  { key: "not_in", label: "not in list" },
  { key: "numeric", label: "numeric" },
  { key: "is_empty", label: "is empty" },
  { key: "date", label: "date" },
] as const;

export type OperatorKey = (typeof operators)[number]["key"];

export interface EspRow {
  id: string;
  label: string;
  group: string;
  ops: Record<OperatorKey, Support>;
}

export interface A11yRule {
  id: string;
  name: string;
  severity: "critical" | "serious" | string;
  criterion: string | null;
  level: string | null;
  info: string;
}

export interface Budget {
  name: string;
  file: string;
  bytes: number | null;
  limitBytes: number | null;
  limit: string;
}

export const maildeno = generated as unknown as {
  packages: Record<"editor" | "renderer", { name: string; version: string; license: string; dependencies: number }>;
  budgets: Budget[];
  espMatrix: EspRow[];
  a11yRules: A11yRule[];
  /** Merge tags the starter template uses, in reading order. */
  starterTags: string[];
};

export const runtimes = ["Node", "Browsers", "Cloudflare Workers", "Vercel Edge", "Deno"] as const;
