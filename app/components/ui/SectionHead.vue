<script setup lang="ts">
defineProps<{ index: string; label: string }>();
</script>

<template>
  <header class="mb-10 max-w-3xl md:mb-14">
    <p v-reveal class="eyebrow mb-5">
      <span class="bead" aria-hidden="true"></span>
      <span>{{ index }} — {{ label }}</span>
    </p>
    <h2 v-reveal:80 class="h-section"><slot name="title" /></h2>
    <p v-if="$slots.default" v-reveal:160 class="lede mt-6"><slot /></p>
  </header>
</template>
