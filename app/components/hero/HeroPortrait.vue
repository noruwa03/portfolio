<script setup lang="ts">
/**
 * The portrait in its arch frame: a string of coral beads laid along the arch, and a few floating chips with the
 * roles from data/profile.ts. Decorative except for the photo itself.
 */
defineProps<{ roles: readonly string[] }>();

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

/** Where each chip floats, in the order of `roles`. A fifth role would need a fifth slot. */
const slots = ["a", "b", "c", "d"] as const;
</script>

<template>
  <div class="relative mx-auto w-full max-w-[380px] lg:mt-6 lg:max-w-none">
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

    <div
      v-for="(role, i) in roles.slice(0, slots.length)"
      :key="role"
      class="chip float no-motion"
      :class="slots[i]"
      aria-hidden="true"
    >
      <span v-if="i < 2" class="bead" :class="i === 0 ? 'bead-brass' : ''"></span>
      {{ role }}
    </div>
  </div>
</template>

<style scoped>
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
.float.d {
  left: -8px;
  top: 38%;
  animation-delay: -1.2s;
}
@media (max-width: 640px) {
  .float.c,
  .float.d {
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
