<script setup lang="ts">
import { sections } from "~/data/profile";

const { progress, active } = useScrollState();

const PER_GAP = 3; // small beads between two section markers
const gap = PER_GAP + 1;
const count = (sections.length - 1) * gap + 1;

const beads = Array.from({ length: count }, (_, i) => ({
  i,
  marker: i % gap === 0,
  section: sections[Math.floor(i / gap)]!,
}));

const lit = (i: number) => i / (count - 1) <= progress.value + 0.0001;
</script>

<template>
  <nav class="bp" aria-hidden="true">
    <div class="bp-thread"></div>
    <div class="bp-fill" :style="{ height: `${progress * 100}%` }"></div>
    <ol class="bp-list">
      <li v-for="b in beads" :key="b.i" class="bp-item">
        <a
          v-if="b.marker"
          :href="b.section.id === 'top' ? '#top' : `#${b.section.id}`"
          tabindex="-1"
          class="bp-marker"
          :class="{ 'is-lit': lit(b.i), 'is-active': active === b.section.id }"
        >
          <span class="bp-tip">{{ b.section.label }}</span>
        </a>
        <span v-else class="bp-small" :class="{ 'is-lit': lit(b.i) }"></span>
      </li>
    </ol>
  </nav>
</template>

<style scoped>
.bp {
  position: fixed;
  left: clamp(8px, 1.1vw, 22px);
  top: 50%;
  z-index: 30;
  display: none;
  width: 14px;
  height: min(60vh, 520px);
  transform: translateY(-50%);
}
@media (min-width: 1180px) {
  .bp {
    display: block;
  }
}
.bp-thread,
.bp-fill {
  position: absolute;
  left: 50%;
  top: 0;
  width: 1.5px;
  margin-left: -0.75px;
  border-radius: 2px;
}
.bp-thread {
  height: 100%;
  background: var(--line-strong);
}
.bp-fill {
  background: linear-gradient(var(--brass), var(--coral));
  transition: height 0.25s linear;
}
.bp-list {
  position: relative;
  display: flex;
  height: 100%;
  flex-direction: column;
  justify-content: space-between;
  align-items: center;
  margin: 0;
  padding: 0;
  list-style: none;
}
.bp-item {
  display: grid;
  place-items: center;
  height: 0;
}
.bp-small {
  width: 4px;
  height: 4px;
  border-radius: 999px;
  background: var(--line-strong);
  transition: background-color 0.3s, transform 0.3s;
}
.bp-small.is-lit {
  background: var(--coral);
}
.bp-marker {
  position: relative;
  display: block;
  width: 11px;
  height: 11px;
  border-radius: 999px;
  background: var(--bg);
  box-shadow: inset 0 0 0 1.5px var(--line-strong);
  transition: transform 0.3s var(--ease), box-shadow 0.3s, background 0.3s;
}
.bp-marker.is-lit {
  box-shadow: inset 0 0 0 1.5px var(--coral);
  background:
    radial-gradient(circle at 32% 28%, rgb(255 255 255 / 0.8) 0 10%, transparent 12%),
    radial-gradient(circle at 38% 34%, var(--coral-hi), var(--coral) 55%, var(--coral-lo));
}
.bp-marker.is-active {
  transform: scale(1.35);
}
.bp-marker:hover {
  transform: scale(1.5);
}
.bp-tip {
  position: absolute;
  left: 22px;
  top: 50%;
  padding: 0.28rem 0.6rem;
  font-family: var(--font-mono);
  font-size: 0.68rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--ink);
  white-space: nowrap;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 999px;
  opacity: 0;
  pointer-events: none;
  transform: translate(-4px, -50%);
  transition: opacity 0.2s, transform 0.25s var(--ease);
}
.bp-marker:hover .bp-tip {
  opacity: 1;
  transform: translate(0, -50%);
}
</style>
