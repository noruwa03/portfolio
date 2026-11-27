export type Theme = "light" | "dark";

/**
 * Theme state. The very first paint is handled by an inline script in app.vue (no flash);
 * this composable keeps Vue in sync with it and persists an explicit choice.
 */
export function useTheme() {
  const theme = useState<Theme>("theme", () => "light");

  function apply(next: Theme, persist = false) {
    theme.value = next;
    if (!import.meta.client) return;
    document.documentElement.dataset.theme = next;
    if (persist) {
      try {
        localStorage.setItem("theme", next);
      } catch {
        /* private mode: ignore */
      }
    }
  }

  function toggle() {
    apply(theme.value === "dark" ? "light" : "dark", true);
  }

  /** Call once on the client, after mount. */
  function init() {
    theme.value = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", (e) => {
      let stored: string | null = null;
      try {
        stored = localStorage.getItem("theme");
      } catch {
        /* ignore */
      }
      if (!stored) apply(e.matches ? "dark" : "light");
    });
  }

  return { theme, toggle, init };
}
