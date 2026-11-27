<script setup lang="ts">
import type { NuxtError } from "#app";
import { profile } from "~/data/profile";

const props = defineProps<{ error: NuxtError }>();
const notFound = computed(() => props.error.statusCode === 404);

useHead({
  htmlAttrs: { lang: "en" },
  title: `${notFound.value ? "Page not found" : "Something went wrong"} — ${profile.name}`,
  meta: [{ name: "robots", content: "noindex" }],
  script: [{ key: "theme-init", innerHTML: themeScript, tagPosition: "head", tagPriority: "critical" }],
});

const goHome = () => clearError({ redirect: "/" });
</script>

<template>
  <div class="relative isolate grid min-h-dvh place-items-center overflow-hidden px-6 py-16 text-center">
    <div class="lattice -z-10" aria-hidden="true"></div>
    <main>
      <p class="eyebrow justify-center"><span class="bead" aria-hidden="true"></span> {{ error.statusCode }}</p>
      <h1 class="h-section mt-6">
        <template v-if="notFound">This page slipped <em class="accent">off the string.</em></template>
        <template v-else>Something <em class="accent">snapped.</em></template>
      </h1>
      <p class="lede mx-auto mt-6">
        {{ notFound ? "The page you were looking for isn’t here — but the rest of the site is." : "That one’s on me. Try again in a moment." }}
      </p>
      <button type="button" class="btn btn-primary mt-9" @click="goHome">Back to the start</button>
    </main>
  </div>
</template>
