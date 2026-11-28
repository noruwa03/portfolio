import type { EditorHandle } from "@maildeno/editor/init";
import type { ThemeOptions } from "@maildeno/editor";
import type { Context, MergeTags, Target, Template } from "@maildeno/renderer";
import { REGISTERED_TAGS } from "~/data/maildeno/mergeTags";

export type WorkshopStatus = "idle" | "loading" | "ready" | "error";

/** Colours for the embedded editor, matched to the site palette (light + dark). */
const editorTheme: ThemeOptions = {
  primary: "#b3261e",
  primaryHover: "#8e1f18",
  onPrimary: "#fff8f0",
  background: "#efe5d5",
  surface: "#fbf7f0",
  surfaceMuted: "#f1e8d8",
  text: "#1b140f",
  textMuted: "#6b5b4e",
  textSubtle: "#6f6054",
  border: "#e0d3be",
  // Canvas selection in brass, row selection in coral: the two outlines read as different things.
  selection: "#b4862e",
  selectionBg: "#f7ecd3",
  selectionFg: "#6b4c0d",
  rowSelection: "#c3342a",
  rowSelectionBg: "#fbe5e1",
  rowSelectionFg: "#8e1f18",
  canvasBg: "#ece3d3",
  dark: {
    primary: "#ff6a55",
    primaryHover: "#ff8573",
    onPrimary: "#1b0d0a",
    background: "#130e0b",
    surface: "#1f1713",
    surfaceMuted: "#281d17",
    text: "#f5ecdd",
    textMuted: "#a8977f",
    textSubtle: "#a39279",
    border: "#3a2c22",
    selection: "#e3ae4b",
    selectionBg: "#3a2a12",
    selectionFg: "#f4cf86",
    rowSelection: "#ff6a55",
    rowSelectionBg: "#3a1a15",
    rowSelectionFg: "#ffa595",
    accentBg: "#ff6a55",
    accentText: "#1b0d0a",
    canvasBg: "#0d0806",
  },
};

/**
 * Loads the *real* @maildeno/editor and @maildeno/renderer in the browser and keeps them in sync:
 * every committed edit is read back with getJson() and re-rendered locally by the WASM engine.
 * Nothing here talks to a server.
 */
export function useMaildenoWorkshop() {
  const { theme } = useTheme();

  const status = ref<WorkshopStatus>("idle");
  const error = ref("");
  const rendererReady = ref(false);
  /** The template currently being rendered: the editor's live JSON, or the starter on small screens. */
  const template = shallowRef<Template | null>(null);

  let handle: EditorHandle | null = null;
  let renderer: typeof import("@maildeno/renderer") | null = null;
  let starter: Template | null = null;
  let stopChange: (() => void) | null = null;
  let stopGuard: (() => void) | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;

  /** Opening a template through the adapter is asynchronous: wait for it, and fall back to `setJson` if it never lands. */
  async function starterLoaded(h: EditorHandle, t: Template) {
    const rows = () => (h.getJson() as { rows?: unknown[] } | null)?.rows?.length ?? 0;
    for (let i = 0; i < 40 && !rows(); i++) await new Promise((r) => setTimeout(r, 50));
    if (!rows()) h.setJson(t, { history: "reset" });
  }

  async function loadStarter(): Promise<Template> {
    if (!starter) starter = (await import("~/data/maildeno/starter-template.json")).default as unknown as Template;
    return starter;
  }

  async function loadRenderer() {
    if (!import.meta.client) return;
    renderer ??= await import("@maildeno/renderer");
    rendererReady.value = true;
  }

  /** Small screens: no editor, but the renderer still runs on the starter template. */
  async function prepareStatic() {
    if (!import.meta.client || template.value) return;
    const [t] = await Promise.all([loadStarter(), loadRenderer()]);
    template.value ??= t;
  }

  async function launch(host: HTMLElement) {
    if (!import.meta.client || status.value === "loading" || status.value === "ready") return;
    status.value = "loading";
    error.value = "";
    try {
      const [editor, t] = await Promise.all([import("@maildeno/editor/init"), loadStarter(), loadRenderer()]);

      // The editor already offers nine "Common tags" (first_name, email, order_id, …). These are the rest: the starter
      // template's own tags plus a few extras, so its picker lists every tag the preview form can fill.
      editor.registerMergeTags(REGISTERED_TAGS);

      // Open the starter the way a real host opens a saved template: by id, through the storage adapter. That is what
      // puts its name in the header — `setJson` swaps the design only and leaves the name alone. The editor shows its
      // "Saved templates" and "New template" buttons only when the adapter can list templates, so the built-in
      // browser-storage adapter keeps answering for everything except the starter itself.
      const local = editor.createLocalStorageAdapter();
      handle = await editor.init({
        container: host,
        templateId: t.template_id,
        storageAdapter: {
          loadTemplate: async (id) =>
            id === t.template_id
              ? structuredClone({ name: t.template_name, canvasStyles: t.canvas, rows: t.rows as Record<string, unknown>[] })
              : local.loadTemplate(id),
          listTemplates: () => local.listTemplates(),
        },
        capabilities: { export: ["html", "mjml", "react", "json"], import: ["html", "json"] },
        theme: editorTheme,
      });
      handle.element.setAttribute("color-mode", theme.value);
      await starterLoaded(handle, t);
      template.value = (handle.getJson() as unknown as Template | null) ?? t;
      stopGuard = keepBadgesInside(handle.element, host);

      stopChange = handle.onChange(() => {
        clearTimeout(timer);
        timer = setTimeout(() => {
          const json = handle?.getJson();
          if (json) template.value = json as unknown as Template;
        }, 90);
      });
      status.value = "ready";
    } catch (err) {
      status.value = "error";
      error.value = err instanceof Error ? err.message : String(err);
      console.error("[workshop]", err);
    }
  }

  async function render(target: Target, tags: MergeTags, context: Context, minify = true) {
    if (!renderer || !template.value) return null;
    const t0 = performance.now();
    const output = await renderer.render(template.value, { target, mergeTags: tags, context, minify });
    return { output, ms: performance.now() - t0 };
  }

  watch(theme, (t) => handle?.element.setAttribute("color-mode", t));

  function destroy() {
    clearTimeout(timer);
    stopChange?.();
    stopGuard?.();
    stopGuard = null;
    handle?.destroy();
    handle = null;
  }
  onBeforeUnmount(destroy);

  return { status, error, rendererReady, template, launch, prepareStatic, render, destroy };
}
