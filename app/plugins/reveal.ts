/**
 * v-reveal — fade/slide elements in as they enter the viewport.
 *   v-reveal            default
 *   v-reveal:120        with a 120 ms delay
 *   v-reveal.fade       opacity only (use this on anything that contains the live editor:
 *                       a transform on an ancestor breaks its position:fixed popovers)
 *
 * Progressive enhancement: the attribute is only applied from JS, and elements that are already
 * on screen at load are left alone, so there is no flash and no-JS visitors see everything.
 */
export default defineNuxtPlugin((nuxtApp) => {
  let io: IntersectionObserver | null = null;

  const observer = () =>
    (io ??= new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).classList.add("is-in");
          io?.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.06 },
    ));

  nuxtApp.vueApp.directive("reveal", {
    mounted(el: HTMLElement, binding) {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.92 && rect.bottom > 0) return;
      el.setAttribute("data-reveal", binding.modifiers.fade ? "fade" : "");
      if (binding.arg) el.style.setProperty("--d", `${binding.arg}ms`);
      observer().observe(el);
    },
    getSSRProps: () => ({}),
  });
});
