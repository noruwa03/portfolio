/**
 * How the BuildCanvas demo on this page is set up. Everything you would want to change is in this file.
 */
import type { ThemeTokens } from "@buildcanvas/editor";

export type View = "3d" | "plan" | "split";
export type Mode = "explore" | "edit";

/**
 * What the demo opens on. Either the id of a start scene that ships in the package ("benin-modern-house", "studio",
 * "garden", "drilling", … see `getStarters()`), or the address of a scene file of your own: put the JSON you exported
 * from the editor in `public/scenes/` and use "/scenes/my-house.json".
 */
export const SCENE = "benin-modern-house";

/** `src` for a file, `starter` for an id. */
export const sceneProps = /^(\/|https?:)/.test(SCENE) ? { src: SCENE } : { starter: SCENE };

/** Where a visitor's own edits are kept in their browser (for 30 days after the last change), so they come back to them. */
export const STORAGE_KEY = "noruwa-portfolio-house";

/** Explore mode leaves out the oil and gas pack, which is what keeps the Surface and Subsurface buttons off a house. */
export const EXPLORE_PACKS = ["arch", "struct", "elec", "plumb", "leisure", "land"];

/** The editor sits in your page, so it uses your page's font and loads nothing from anyone else's server. */
export const FONT_FAMILY = "'Instrument Sans Variable', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif";

/** The site's brass-and-coral palette, for the editor's light and dark themes. */
export const themeTokens: ThemeTokens = {
  radius: 8,
  light: {
    accent: "#c3342a",
    surface: "#fbf7f0",
    canvas: "#fffaf2",
    sky: "#f1e8d8",
    ground: "#e6d9c0",
    grid: "#d3c4a8",
  },
  dark: {
    accent: "#ff6a55",
    surface: "#1f1713",
    canvas: "#171210",
    sky: "#2a1f18",
    ground: "#21180f",
    grid: "#4a3a2c",
  },
};

/** Below this width of the editor itself it shows one view at a time, so "Plan + 3D" is not offered. */
export const SPLIT_MIN_WIDTH = 860;
