<script setup lang="ts">
import { profile } from "~/data/profile";

const hero = ref<HTMLElement | null>(null);

/* Cursor-lit lattice. Touch devices get a slow idle drift instead. */
let raf = 0;
let tx = 0;
let ty = 0;
const paint = () => {
  raf = 0;
  hero.value?.style.setProperty("--mx", `${tx}px`);
  hero.value?.style.setProperty("--my", `${ty}px`);
};
function onMove(e: PointerEvent) {
  const el = hero.value;
  if (!el) return;
  const r = el.getBoundingClientRect();
  tx = e.clientX - r.left;
  ty = e.clientY - r.top;
  if (!raf) raf = requestAnimationFrame(paint);
}

onMounted(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const touch = window.matchMedia("(hover: none)").matches;
  if (reduce || !touch || !hero.value) return;
  let t = 0;
  let stop = false;
  const el = hero.value;
  const tick = () => {
    if (stop) return;
    t += 0.004;
    const w = el.clientWidth;
    const h = Math.min(el.clientHeight, 900);
    el.style.setProperty("--mx", `${w * (0.55 + 0.3 * Math.cos(t))}px`);
    el.style.setProperty("--my", `${h * (0.4 + 0.22 * Math.sin(t * 1.3))}px`);
    requestAnimationFrame(tick);
  };
  tick();
  onBeforeUnmount(() => (stop = true));
});
</script>

<template>
  <section id="top" ref="hero" class="relative isolate overflow-hidden pb-16 pt-28 md:pb-24 md:pt-40" @pointermove="onMove">
    <div class="hero-lattice absolute inset-0 -z-10" aria-hidden="true">
      <div class="lattice"></div>
      <div class="lattice-lit"></div>
    </div>

    <div class="wrap grid grid-cols-1 items-start gap-14 lg:grid-cols-12 lg:gap-10">
      <div class="lg:col-span-8">
        <p class="eyebrow fade-up" style="--i: 0">
          <span class="bead" aria-hidden="true"></span>
          <span><span lang="bin">Kóyo</span> — hello, in Edo</span>
        </p>

        <h1 class="h-hero mt-7">
          <span class="rise-line"><span style="--i: 0">I build the tools</span></span>
          <span class="rise-line"><span style="--i: 1">other developers</span></span>
          <span class="rise-line"><span style="--i: 2"><em class="accent">build on.</em></span></span>
        </h1>

        <p class="lede fade-up mt-8" style="--i: 3">
          I’m {{ profile.name }}, a  software developer and product engineer building open-source tools that other developers build on. I created <strong class="font-semibold text-ink">Maildeno</strong>, an embeddable email editor with a Rust →
          WebAssembly renderer, and <strong class="font-semibold text-ink">BuildCanvas</strong>, an embeddable 2D and 3D editor for architectural plans, mechanical components, and well-site layouts. Both are designed to run wherever JavaScript does. Scroll down and try them live.
        </p>

        <div class="fade-up mt-10 flex flex-wrap items-center gap-3" style="--i: 4">
          <a href="#workshop" class="btn btn-primary">
            Try Maildeno live
            <Icon name="arrow-down" class="nudge-y" />
          </a>
          <a href="#buildcanvas" class="btn btn-ghost">
            Try BuildCanvas
            <Icon name="arrow-down" class="nudge-y" />
          </a>
          <!-- <a :href="profile.links.cal" target="_blank" rel="noopener" class="link-u ml-1 inline-flex items-center gap-1.5 px-2 py-2 text-[0.95rem] font-semibold text-ink">
            Book a call <Icon name="arrow-up-right" size="14" />
            <span class="sr-only">(opens in a new tab)</span>
          </a> -->
          <a :href="profile.links.resume" download class="link-u inline-flex items-center gap-2 px-2 py-2 text-[0.95rem] font-semibold text-ink">
            Résumé <span class="font-mono text-xs font-normal text-muted">PDF</span>
          </a>
        </div>
      </div>

      <div class="fade-up lg:col-span-4" style="--i: 3">
        <HeroPortrait :roles="profile.roles" />
      </div>
    </div>

    <FocusStrip />
  </section>
</template>

<style scoped>
.hero-lattice {
  -webkit-mask-image: linear-gradient(to bottom, #000 40%, transparent 98%);
  mask-image: linear-gradient(to bottom, #000 40%, transparent 98%);
}
</style>
