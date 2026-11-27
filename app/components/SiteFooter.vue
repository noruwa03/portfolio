<script setup lang="ts">
import { profile } from "~/data/profile";
const year = new Date().getFullYear();
</script>

<template>
  <footer class="border-t border-line bg-bg2/50 pb-10 pt-12">
    <div class="wrap">
      <div class="rule-bead" aria-hidden="true"><span class="bead bead-brass"></span></div>
      <div class="mt-8 flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
        <p class="font-display text-[1.2rem] italic text-ink">
          <span lang="bin">Kóyo</span><span class="not-italic text-muted"> — thanks for stopping by.</span>
        </p>
        <nav aria-label="Footer" class="flex flex-wrap items-center gap-x-6 gap-y-2 text-[0.92rem] font-medium text-ink2">
          <a :href="profile.links.github" target="_blank" rel="noopener" class="link-u">GitHub<span class="sr-only"> (opens in a new tab)</span></a>
          <a :href="profile.links.linkedin" target="_blank" rel="noopener" class="link-u">LinkedIn<span class="sr-only"> (opens in a new tab)</span></a>
          <a :href="profile.links.resume" download class="link-u">Résumé</a>
          <a href="#top" class="link-u">Back to top</a>
        </nav>
      </div>
      <p class="mt-8 text-[0.85rem] text-muted">
        © {{ year }} {{ profile.name }}. Built with Nuxt, Vue and Tailwind — and the Maildeno packages you just used.
      </p>
    </div>
  </footer>
</template>
