<script setup lang="ts">
/**
 * "What I'm building" under the hero: one card per product, each linking to its live demo further down the page.
 * Wording only, on purpose: the numbers live in the Engineering section, where they are read from the packages.
 */
const focus = [
  {
    slug: "maildeno",
    href: "#workshop",
    kicker: "Email infrastructure",
    name: "Maildeno",
    text: "A drag-and-drop email editor and a Rust → WebAssembly renderer. Design a template once, send it through any email platform.",
  },
  {
    slug: "buildcanvas",
    href: "#buildcanvas",
    kicker: "Plan + 3D editor",
    name: "BuildCanvas",
    text: "Draw a plan and watch it stand up in 3D: houses, machine parts, well sites. Drop it into any app with one tag.",
  },
] as const;
</script>

<template>
  <div class="wrap">
    <div class="fade-up mt-16 border-t border-line pt-8 md:mt-20" style="--i: 5">
      <h2 class="eyebrow mb-5 leading-normal"><span class="bead bead-brass" aria-hidden="true"></span> What I’m building</h2>
      <ul class="grid grid-cols-1 gap-5 md:grid-cols-2">
        <li v-for="f in focus" :key="f.slug">
          <a :href="f.href" class="focus card group flex h-full items-center gap-5 !p-4 sm:!p-5">
            <div class="art hidden shrink-0 rounded-xl border border-line bg-bg2/70 p-2 sm:block">
              <ProjectArt :slug="f.slug" />
            </div>
            <div class="min-w-0">
              <p class="font-mono text-[0.7rem] font-medium uppercase tracking-[0.12em] text-muted">{{ f.kicker }}</p>
              <h3 class="mt-1 font-display text-[1.5rem] font-medium leading-tight tracking-tight text-ink">{{ f.name }}</h3>
              <p class="mt-2 text-[0.95rem] text-ink2">{{ f.text }}</p>
              <p class="mt-3 inline-flex items-center gap-2 text-[0.92rem] font-semibold text-ink">
                <span class="link-u">Try it live</span>
                <Icon name="arrow-down" size="15" class="transition-transform duration-300 group-hover:translate-y-0.5" />
              </p>
            </div>
          </a>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.art {
  width: 9.5rem;
}
.focus:hover {
  transform: translateY(-2px);
}
</style>
