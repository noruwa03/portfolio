<script setup lang="ts">
import { roles, education, certifications } from "~/data/experience";
import { profile } from "~/data/profile";
</script>

<template>
  <section id="experience" class="section border-t border-line bg-bg2/50" aria-labelledby="exp-title">
    <div class="wrap">
      <div class="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
        <div class="lg:col-span-4">
          <div class="lg:sticky lg:top-28">
            <SectionHead index="04" label="Experience">
              <template #title><span id="exp-title">Where I’ve <em class="accent">built.</em></span></template>
              Since 2021 I’ve worked remotely with teams in Nigeria, the US and Tanzania — and since 2026, on my own.
            </SectionHead>
            <a :href="profile.links.resume" download class="btn btn-ghost">
              Download résumé <span class="font-mono text-xs font-normal text-muted">PDF</span>
              <Icon name="download" />
            </a>
          </div>
        </div>

        <ol class="timeline lg:col-span-8">
          <li v-for="(r, i) in roles" :key="r.company" v-reveal:[i*60] class="tl-item">
            <span class="tl-bead" :class="{ 'is-now': r.current }" aria-hidden="true"></span>
            <article>
              <p class="font-mono text-[0.74rem] uppercase tracking-[0.14em] text-muted">
                {{ r.period }}
                <span v-if="r.current" class="ml-2 rounded-full bg-coral/15 px-2 py-0.5 text-coralink">Now</span>
              </p>
              <h3 class="h-card mt-2">
                {{ r.title }}
                <span class="mx-1.5 text-muted" aria-hidden="true">·</span><em class="accent">{{ r.company }}</em>
              </h3>
              <p class="mt-1 text-[0.9rem] text-muted">{{ r.place }}</p>
              <ul class="mt-4 space-y-2.5">
                <li v-for="pt in r.points" :key="pt" class="flex gap-3 text-[0.97rem] text-ink2">
                  <span class="mt-[0.62rem] size-1.5 shrink-0 rounded-full bg-brass" aria-hidden="true"></span>
                  <span>{{ pt }}</span>
                </li>
              </ul>
              <ul class="mt-4 flex flex-wrap gap-1.5" aria-label="Technologies">
                <li v-for="s in r.stack" :key="s" class="chip">{{ s }}</li>
              </ul>
            </article>
          </li>
        </ol>
      </div>

      <div class="mt-16 grid grid-cols-1 gap-5 md:grid-cols-2">
        <article v-reveal class="card">
          <p class="eyebrow mb-4"><span class="bead bead-brass" aria-hidden="true"></span> Education</p>
          <h3 class="h-card">{{ education.degree }}</h3>
          <p class="mt-2 text-[0.97rem] text-ink2">{{ education.school }}, {{ education.place }}</p>
          <p class="mt-1 font-mono text-[0.74rem] uppercase tracking-[0.12em] text-muted">{{ education.period }}</p>
          <p class="mt-4 text-[0.95rem] text-ink2">{{ education.note }}</p>
        </article>

        <article v-reveal:80 class="card">
          <p class="eyebrow mb-4"><span class="bead bead-brass" aria-hidden="true"></span> Certifications</p>
          <ul class="divide-y divide-line">
            <li v-for="c in certifications" :key="c.href" class="py-4 first:pt-0 last:pb-0">
              <a :href="c.href" target="_blank" rel="noopener" class="group flex items-start justify-between gap-4">
                <span>
                  <span class="block font-display text-[1.15rem] font-medium leading-snug tracking-tight text-ink">{{ c.title }}</span>
                  <span class="mt-1 block text-[0.9rem] text-muted">{{ c.issuer }} · {{ c.period }}</span>
                </span>
                <Icon name="arrow-up-right" size="18" class="mt-1 shrink-0 text-muted transition group-hover:text-coralink" />
                <span class="sr-only">(opens in a new tab)</span>
              </a>
            </li>
          </ul>
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
.timeline {
  position: relative;
  margin: 0;
  padding: 0 0 0 2.25rem;
  list-style: none;
}
.timeline::before {
  content: "";
  position: absolute;
  left: 0.6rem;
  top: 0.4rem;
  bottom: 0.4rem;
  width: 1.5px;
  background: linear-gradient(var(--brass), var(--line-strong) 18%, var(--line-strong) 100%);
}
.tl-item {
  position: relative;
  padding-bottom: 3rem;
}
.tl-item:last-child {
  padding-bottom: 0;
}
.tl-bead {
  position: absolute;
  left: -2.25rem;
  top: 0.15rem;
  width: 1.25rem;
  height: 1.25rem;
  border-radius: 999px;
  background: var(--bg-2);
  box-shadow: inset 0 0 0 1.5px var(--line-strong);
}
.tl-bead::after {
  content: "";
  position: absolute;
  inset: 0.28rem;
  border-radius: 999px;
  background: var(--brass);
}
.tl-bead.is-now {
  box-shadow: inset 0 0 0 1.5px var(--coral);
}
.tl-bead.is-now::after {
  background:
    radial-gradient(circle at 32% 28%, rgb(255 255 255 / 0.85) 0 12%, transparent 14%),
    radial-gradient(circle at 38% 34%, var(--coral-hi), var(--coral) 55%, var(--coral-lo));
  animation: breathe 3.2s ease-in-out infinite;
}
@media (prefers-reduced-motion: reduce) {
  .tl-bead.is-now::after {
    animation: none;
  }
}
</style>
