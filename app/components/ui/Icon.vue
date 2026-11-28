<script setup lang="ts">
/** Minimal inline icon set. Stroke icons by default; brand marks are filled. */
const props = defineProps<{ name: string; size?: number | string }>();

const stroke: Record<string, string> = {
  "arrow-right": "M5 12h14M13 6l6 6-6 6",
  "arrow-down": "M12 5v14M6 13l6 6 6-6",
  "arrow-up": "M12 19V5M6 11l6-6 6 6",
  "arrow-up-right": "M7 17 17 7M8 7h9v9",
  sun: "M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",
  moon: "M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z",
  copy: "M9 9h10a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V10a1 1 0 0 1 1-1zM5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1",
  check: "M5 12.5 9.5 17 19 7.5",
  mail: "M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM3 7l9 6.5L21 7",
  menu: "M4 8h16M4 16h16",
  close: "M6 6l12 12M18 6 6 18",
  download: "M12 4v11M7 11l5 5 5-5M5 20h14",
  calendar: "M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM8 2v4M16 2v4M4 10h16",
  play: "M8 5.5v13l11-6.5z",
  wifi: "M2 9a15 15 0 0 1 20 0M5 12.5a10.5 10.5 0 0 1 14 0M8.5 16a5.5 5.5 0 0 1 7 0M12 19.5h.01",
  "wifi-off": "M2 2l20 20M8.5 16a5.5 5.5 0 0 1 4.2-1.3M5 12.5a10.5 10.5 0 0 1 4-2.3M2 9a15 15 0 0 1 5-3M16 6.2A15 15 0 0 1 22 9M19 12.5a10.5 10.5 0 0 0-2.3-1.5M12 19.5h.01",
  sparkle: "M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18",
};

const fill: Record<string, string> = {
  github:
    "M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.7 5.4-5.27 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z",
  linkedin:
    "M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45z",
  x: "M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.21-6.82-5.97 6.82H1.67l7.73-8.84L1.25 2.25h6.83l4.71 6.23 5.45-6.23zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64z",
};

const isFill = computed(() => props.name in fill);
</script>

<template>
  <svg
    v-if="name === 'devto'"
    viewBox="0 0 24 24"
    :width="size ?? '1em'"
    :height="size ?? '1em'"
    aria-hidden="true"
  >
    <rect x="1.5" y="3.5" width="21" height="17" rx="3" fill="none" stroke="currentColor" stroke-width="1.8" />
    <text x="12" y="15.4" text-anchor="middle" font-family="ui-sans-serif, system-ui, sans-serif" font-size="8.6" font-weight="800" fill="currentColor">DEV</text>
  </svg>
  <svg
    v-else-if="isFill"
    viewBox="0 0 24 24"
    :width="size ?? '1em'"
    :height="size ?? '1em'"
    fill="currentColor"
    aria-hidden="true"
  >
    <path :d="fill[name]" />
  </svg>
  <svg
    v-else
    viewBox="0 0 24 24"
    :width="size ?? '1em'"
    :height="size ?? '1em'"
    fill="none"
    stroke="currentColor"
    stroke-width="1.8"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path :d="stroke[name]" />
  </svg>
</template>
