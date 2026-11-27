<script setup lang="ts">
const { theme, toggle } = useTheme();
const isDark = computed(() => theme.value === "dark");
</script>

<template>
  <button
    type="button"
    class="grid size-10 place-items-center rounded-full border border-line text-ink transition hover:border-ink hover:bg-surface2"
    :aria-label="isDark ? 'Switch to light theme' : 'Switch to dark theme'"
    :title="isDark ? 'Light theme' : 'Dark theme'"
    @click="toggle"
  >
    <Icon :name="isDark ? 'sun' : 'moon'" size="18" />
  </button>
</template>
