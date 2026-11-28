<script setup lang="ts">
withDefaults(defineProps<{ arch?: boolean; corners?: boolean; tag?: string }>(), {
  arch: false,
  corners: true,
  tag: "div",
});
</script>

<template>
  <component :is="tag" class="plaque" :class="{ 'plaque-arch': arch }">
    <template v-if="corners && !arch">
      <Rosette class="corner left-[-11px] top-[-11px]" />
      <Rosette class="corner right-[-11px] top-[-11px]" />
      <Rosette class="corner bottom-[-11px] left-[-11px]" />
      <Rosette class="corner bottom-[-11px] right-[-11px]" />
    </template>
    <slot />
  </component>
</template>

<style scoped>
.corner {
  position: absolute;
  z-index: 2;
  width: 22px;
  height: 22px;
  padding: 2px;
  color: var(--brass);
  background: var(--bg);
  border-radius: 999px;
  pointer-events: none;
}
</style>
