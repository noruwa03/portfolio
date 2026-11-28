<script setup lang="ts">
/** A row of big numbers with a caption under each. Used twice in Engineering: once for the whole portfolio, once for BuildCanvas. */
defineProps<{ items: { value: string; label: string }[] }>();
</script>

<template>
  <dl v-reveal class="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-4 md:gap-x-10">
    <div v-for="s in items" :key="s.label" class="flex flex-col-reverse gap-1.5">
      <dt class="text-[0.86rem] leading-snug text-muted">{{ s.label }}</dt>
      <dd class="font-display text-[2.6rem] font-medium leading-none tracking-tight text-ink">{{ s.value }}</dd>
    </div>
  </dl>
</template>
