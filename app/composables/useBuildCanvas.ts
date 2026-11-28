export type BuildCanvasStatus = "idle" | "loading" | "ready" | "error";

/**
 * Loads the real @buildcanvas/editor in the browser, on demand. Importing its `element` entry registers the
 * `<build-canvas>` custom element, which keeps its own styles inside a shadow root, so the site's CSS and the
 * editor's never touch. Nothing here talks to a server.
 *
 * `status` becomes "ready" when the element is defined and can be rendered. The editor itself reports in later with
 * its own `ready` event (see BuildCanvasStage).
 */
export function useBuildCanvas() {
  const status = ref<BuildCanvasStatus>("idle");
  const error = ref("");

  async function launch() {
    if (!import.meta.client || status.value === "loading" || status.value === "ready") return;
    status.value = "loading";
    error.value = "";
    try {
      await import("@buildcanvas/editor/element");
      await customElements.whenDefined("build-canvas");
      status.value = "ready";
    } catch (err) {
      status.value = "error";
      error.value = err instanceof Error ? err.message : String(err);
      console.error("[buildcanvas]", err);
    }
  }

  return { status, error, launch };
}
