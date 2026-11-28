<script setup lang="ts">
import { roots } from "~/data/roots";
</script>

<template>
  <section id="roots" class="section relative overflow-hidden border-t border-line" aria-labelledby="roots-title">
    <div class="roots-lattice absolute inset-0" aria-hidden="true">
      <div class="lattice"></div>
    </div>

    <div class="wrap relative">
      <SectionHead index="06" label="Roots">
        <template #title><span id="roots-title">Brass, beads <em class="accent">&amp; bytes.</em></span></template>
        {{ roots.lede }}
      </SectionHead>

      <ol class="plates">
        <li v-for="(p, i) in roots.plates" :key="p.n" v-reveal:[i*110] class="plate">
          <span class="plate-bead" aria-hidden="true"><span>{{ p.n }}</span></span>
          <p class="eyebrow mt-7">{{ p.kicker }}</p>
          <h3 class="h-card mt-3">{{ p.title }}</h3>
          <p class="mt-4 text-[0.97rem] text-ink2">{{ p.body }}</p>
          <p class="mt-5 border-l-2 border-brass pl-4 font-display text-[1.12rem] italic leading-snug text-ink">
            {{ p.principle }}
          </p>
        </li>
      </ol>

      <div v-reveal class="mt-14 grid grid-cols-1 items-start gap-6 border-t border-line pt-10 md:grid-cols-12">
        <p class="font-display text-[clamp(1.5rem,3.2vw,2.3rem)] italic leading-tight text-ink md:col-span-4">
          <span lang="bin">Kóyo</span> <span class="not-italic text-muted">— hello, in Edo.</span>
        </p>
        <p class="text-[0.97rem] text-ink2 md:col-span-8">{{ roots.note }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.roots-lattice {
  -webkit-mask-image: linear-gradient(to bottom, #000 0%, transparent 70%);
  mask-image: linear-gradient(to bottom, #000 0%, transparent 70%);
}
.plates {
  position: relative;
  display: grid;
  gap: 3.25rem;
  margin: 0;
  padding: 0;
  list-style: none;
}
@media (min-width: 900px) {
  .plates {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 2.75rem;
  }
  /* the thread the beads are strung on */
  .plates::before {
    content: "";
    position: absolute;
    left: 0;
    right: 0;
    top: 1.65rem;
    height: 1.5px;
    background: linear-gradient(90deg, var(--brass), color-mix(in oklab, var(--brass) 25%, transparent));
  }
}
.plate {
  position: relative;
}
.plate-bead {
  position: relative;
  display: grid;
  place-items: center;
  width: 3.3rem;
  height: 3.3rem;
  border-radius: 999px;
  background:
    radial-gradient(circle at 32% 26%, rgb(255 255 255 / 0.55) 0 10%, transparent 13%),
    radial-gradient(circle at 38% 34%, var(--coral-hi), var(--coral) 55%, var(--coral-lo) 100%);
  box-shadow: 0 10px 22px -10px color-mix(in oklab, var(--coral) 80%, black), inset 0 -3px 6px rgb(0 0 0 / 0.25);
}
.plate-bead span {
  font-family: var(--font-display);
  font-size: 1.15rem;
  font-weight: 500;
  color: var(--on-coral);
  letter-spacing: -0.02em;
}
</style>
