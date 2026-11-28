<script setup lang="ts">
/** A thin brass-to-coral bar for "how much of the budget is used" style comparisons. */
const props = defineProps<{
  /** 0–100. Anything above 0 is drawn at least a sliver wide so it never looks empty. */
  pct: number;
  /** Read out by screen readers in place of the bar, e.g. "Core: 12 KB of a 20 KB budget, 60% used". */
  label: string;
}>();

const width = computed(() => `${Math.min(100, Math.max(props.pct, 2))}%`);
</script>

<template>
  <div class="bar" role="img" :aria-label="label">
    <span class="bar-fill" :style="{ width }"></span>
  </div>
</template>

<style scoped>
.bar {
  height: 0.55rem;
  overflow: hidden;
  background: color-mix(in oklab, var(--ink) 9%, transparent);
  border-radius: 999px;
}
.bar-fill {
  display: block;
  height: 100%;
  background: linear-gradient(90deg, var(--brass), var(--coral));
  border-radius: 999px;
}
</style>
