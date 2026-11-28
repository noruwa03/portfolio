<script setup lang="ts">
import { highlight, type Lang } from "~/utils/highlight";

const props = defineProps<{ code: string; lang: Lang; label: string }>();

const html = computed(() => highlight(props.code, props.lang));
const gutter = computed(() => {
  const n = props.code.split("\n").length;
  let s = "";
  for (let i = 1; i <= n; i++) s += i + (i < n ? "\n" : "");
  return s;
});
</script>

<template>
  <div class="code thin-scroll" tabindex="0" role="region" :aria-label="label">
    <div class="grid">
      <pre class="gutter" aria-hidden="true">{{ gutter }}</pre>
      <pre class="body"><code v-html="html"></code></pre>
    </div>
  </div>
</template>

<style scoped>
.code {
  height: 100%;
  overflow: auto;
  background: var(--surface);
  font-size: 0.78rem;
  line-height: 1.7;
}
.grid {
  display: grid;
  grid-template-columns: auto 1fr;
  min-width: max-content;
}
pre {
  margin: 0;
  font-family: var(--font-mono);
  font-size: inherit;
  line-height: inherit;
}
.gutter {
  position: sticky;
  left: 0;
  z-index: 1;
  padding: 1rem 0.9rem 1rem 1rem;
  text-align: right;
  color: color-mix(in oklab, var(--muted) 70%, transparent);
  background: var(--surface);
  border-right: 1px solid var(--line);
  user-select: none;
}
.body {
  padding: 1rem 1.25rem 1rem 1rem;
  color: var(--ink-2);
  tab-size: 2;
}
</style>
