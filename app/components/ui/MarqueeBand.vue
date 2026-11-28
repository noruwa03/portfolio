<script setup lang="ts">
/**
 * A full-width band: a short italic heading on the left, a slow marquee of names on the right.
 *
 * The list is drawn twice so the loop has no seam; the second copy is hidden from assistive technology.
 * The speed is set per item, so a band of 14 names and a band of 125 scroll at the same pace.
 */
const props = withDefaults(
  defineProps<{
    heading: string;
    items: readonly string[];
    /** Accessible name of the band (the heading is decorative type, this is what is announced). */
    label: string;
    /** Scroll the other way, so two bands in one section do not move in lockstep. */
    reverse?: boolean;
    /** Seconds each name takes to cross, which sets the pace. Default is a calm ~70 px per second. */
    secondsPerItem?: number;
  }>(),
  { reverse: false, secondsPerItem: 4.3 },
);

const speed = computed(() => ({
  "--marquee-s": `${Math.round(props.items.length * props.secondsPerItem)}s`,
  "--marquee-dir": props.reverse ? "reverse" : "normal",
}));
</script>

<template>
  <div role="group" :aria-label="label" class="border-y border-line bg-bg2/60 py-7">
    <div class="wrap flex flex-col items-start gap-4 md:flex-row md:items-center md:gap-8">
      <p class="shrink-0 font-display text-lg italic leading-tight text-ink md:max-w-[11rem]">{{ heading }}</p>
      <div class="marquee w-full min-w-0 md:w-auto md:flex-1" :style="speed">
        <ul v-for="n in 2" :key="n" class="marquee-track m-0 list-none p-0" :aria-hidden="n === 2 ? 'true' : undefined">
          <li v-for="(name, i) in items" :key="i" class="flex items-center gap-11 whitespace-nowrap">
            <span class="font-display text-[1.45rem] font-medium tracking-tight text-ink2">{{ name }}</span>
            <span class="bead bead-brass" aria-hidden="true"></span>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>
