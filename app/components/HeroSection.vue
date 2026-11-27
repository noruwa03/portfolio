<script setup lang="ts">
import { profile } from "~/data/profile";
import { maildeno } from "~/data/maildeno";

const hero = ref<HTMLElement | null>(null);

/* Every figure is read from the installed packages (see scripts/sync-maildeno-data.mjs). */
const stats = [
  { value: String(Object.keys(maildeno.packages).length), label: "MIT-licensed npm packages" },
  { value: String(maildeno.espMatrix.length), label: "conditional-logic dialects" },
  { value: String(maildeno.a11yRules.length), label: "built-in accessibility checks" },
  { value: String(maildeno.packages.renderer.dependencies), label: "runtime dependencies in the renderer" },
];

/* A string of coral beads laid along the arch of the portrait frame. */
const BEADS = 21;
// Rounded on purpose: Node and the browser can disagree in the last digit of cos/sin, which would
// otherwise show up as a hydration attribute mismatch.
const round2 = (n: number) => Math.round(n * 100) / 100;
const arcBeads = Array.from({ length: BEADS }, (_, i) => {
  const t = Math.PI * (i / (BEADS - 1));
  const r = 213;
  return {
    x: round2(222 - r * Math.cos(t)),
    y: round2(222 - r * Math.sin(t)),
    s: round2(5.2 + 3.4 * Math.sin(t)),
    d: i * 70,
  };
});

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
          I’m {{ profile.name }}, a product-focused full-stack engineer and the founder of
          <strong class="font-semibold text-ink">Maildeno</strong> — an embeddable email editor and a Rust →
          WebAssembly renderer that run wherever JavaScript does. Scroll down and try them, live.
        </p>

        <div class="fade-up mt-10 flex flex-wrap items-center gap-3" style="--i: 4">
          <a href="#workshop" class="btn btn-primary">
            Try Maildeno live
            <Icon name="arrow-down" class="nudge-y" />
          </a>
          <a :href="profile.links.cal" target="_blank" rel="noopener" class="btn btn-ghost">
            Book a call
            <Icon name="arrow-up-right" class="nudge-xy" />
          </a>
          <a :href="profile.links.resume" download class="link-u ml-1 inline-flex items-center gap-2 px-2 py-2 text-[0.95rem] font-semibold text-ink">
            Résumé <span class="font-mono text-xs font-normal text-muted">PDF</span>
          </a>
        </div>
      </div>

      <!-- Portrait -->
      <div class="fade-up relative mx-auto w-full max-w-[380px] lg:col-span-4 lg:mt-6 lg:max-w-none" style="--i: 3">
        <svg class="arc" viewBox="0 0 444 240" aria-hidden="true">
          <defs>
            <radialGradient id="hero-bead" cx="36%" cy="30%" r="75%">
              <stop offset="0" style="stop-color: var(--coral-hi)" />
              <stop offset=".55" style="stop-color: var(--coral)" />
              <stop offset="1" style="stop-color: var(--coral-lo)" />
            </radialGradient>
          </defs>
          <g v-for="(b, i) in arcBeads" :key="i" class="arc-bead no-motion" :style="{ animationDelay: `${b.d}ms` }">
            <circle :cx="b.x" :cy="b.y" :r="b.s" fill="url(#hero-bead)" />
            <circle :cx="b.x - b.s * 0.32" :cy="b.y - b.s * 0.36" :r="b.s * 0.24" fill="#fff" opacity=".8" />
          </g>
        </svg>

        <Plaque arch :corners="false" class="portrait">
          <picture>
            <source srcset="/images/noruwa.webp" type="image/webp" />
            <img
              src="/images/noruwa.jpg"
              width="618"
              height="642"
              alt="Noruwa Obaseki smiling, in black-framed glasses and a white shirt printed with NASA logos, against a warm brown backdrop"
              class="aspect-[4/5] w-full rounded-t-[999px] rounded-b-md object-cover"
              style="object-position: 50% 24%"
              fetchpriority="high"
            />
          </picture>
        </Plaque>

        <div class="chip float a no-motion" aria-hidden="true">
          <span class="bead bead-brass"></span>
          {{ maildeno.packages.editor.name }} <b>v{{ maildeno.packages.editor.version }}</b>
        </div>
        <div class="chip float b no-motion" aria-hidden="true">
          <span class="bead"></span>
          {{ maildeno.packages.renderer.name }} <b>v{{ maildeno.packages.renderer.version }}</b>
        </div>
        <div class="chip float c no-motion" aria-hidden="true">Rust → WebAssembly</div>
      </div>
    </div>

    <div class="wrap">
      <dl class="fade-up mt-16 grid grid-cols-2 gap-x-6 gap-y-8 border-t border-line pt-8 md:mt-20 md:grid-cols-4 md:gap-x-10" style="--i: 5">
        <div v-for="s in stats" :key="s.label" class="flex flex-col-reverse gap-1.5">
          <dt class="text-[0.86rem] leading-snug text-muted">{{ s.label }}</dt>
          <dd class="font-display text-[2.6rem] font-medium leading-none tracking-tight text-ink">{{ s.value }}</dd>
        </div>
      </dl>
    </div>
  </section>
</template>

<style scoped>
.hero-lattice {
  -webkit-mask-image: linear-gradient(to bottom, #000 40%, transparent 98%);
  mask-image: linear-gradient(to bottom, #000 40%, transparent 98%);
}
.arc {
  position: absolute;
  left: -5.5%;
  top: 0;
  width: 111%;
  max-width: none;
  z-index: 3;
  transform: translateY(-9.17%);
  pointer-events: none;
  overflow: visible;
}
.arc-bead {
  transform-box: fill-box;
  transform-origin: center;
  animation: breathe 5.5s ease-in-out infinite;
}
.portrait {
  margin-top: 0;
}
.float {
  position: absolute;
  z-index: 4;
  background: var(--surface);
  box-shadow: var(--shadow);
  animation: bob 7s ease-in-out infinite;
}
.float b {
  font-weight: 600;
  color: var(--brass-ink);
}
.float.a {
  left: -14px;
  bottom: 22%;
}
.float.b {
  right: -10px;
  bottom: 9%;
  animation-delay: -2.4s;
}
.float.c {
  right: -4px;
  top: 46%;
  animation-delay: -4.6s;
}
@media (max-width: 640px) {
  .float.c {
    display: none;
  }
  .float.a {
    left: -6px;
  }
  .float.b {
    right: -6px;
  }
}
</style>
