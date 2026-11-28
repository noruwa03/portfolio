import generated from "./generated.json";

/**
 * Facts read from the installed @buildcanvas/editor package by scripts/sync-buildcanvas-data.mjs
 * (version, component / pack / template / starter counts, bytes per entry point, the Benin house starter scene).
 */
export interface BuildCanvasPack {
  id: string;
  label: string;
  components: number;
  templates: number;
}

export interface BuildCanvasEntry {
  id: "component" | "element" | "standalone" | "headless";
  specifier: string;
  file: string;
  peers: string[];
  files: number;
  bytes: number;
  gzip: number;
}

export const buildcanvas = generated as unknown as {
  package: { name: string; version: string; license: string; dependencies: number; peerDependencies: string[] };
  totals: { packs: number; components: number; templates: number; starters: number };
  packs: BuildCanvasPack[];
  starters: { id: string; label: string; group: string }[];
  /** The name of every component, pack by pack. */
  componentLabels: string[];
  house: { id: string; entities: number; levels: number; bytes: number; gzip: number } | null;
  entries: BuildCanvasEntry[];
};

/** The start scene the live demo opens on (an id from the package's own starter list). */
export const HOUSE_STARTER = "benin-modern-house";

/** Where this visitor's edits are kept in their browser, and for how long (the package clears the copy after this). */
export const BUILDCANVAS_STORAGE_KEY = "noruwa-portfolio-house";

export const entryOf = (id: BuildCanvasEntry["id"]) => buildcanvas.entries.find((e) => e.id === id)!;
