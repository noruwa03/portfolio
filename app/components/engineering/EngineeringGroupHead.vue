<script setup lang="ts">
/** Heading for one product inside the Engineering section ("Maildeno", "BuildCanvas"). */
defineProps<{ kicker: string }>();
</script>

<template>
  <header class="mb-8 flex flex-col justify-between gap-6 md:mb-10 md:flex-row md:items-end">
    <div class="max-w-2xl">
      <p v-reveal class="eyebrow mb-4">
        <span class="bead bead-brass" aria-hidden="true"></span>
        <span>{{ kicker }}</span>
      </p>
      <h3 v-reveal:80 class="group-title"><slot name="title" /></h3>
      <p v-if="$slots.default" v-reveal:160 class="mt-4 text-[1.02rem] leading-relaxed text-ink2"><slot /></p>
    </div>
    <div v-if="$slots.actions" v-reveal:200 class="flex flex-wrap gap-3"><slot name="actions" /></div>
  </header>
</template>

<style scoped>
.group-title {
  font-size: clamp(1.7rem, 3.4vw, 2.6rem);
  font-weight: 480;
  letter-spacing: -0.03em;
  line-height: 1.04;
}
</style>
