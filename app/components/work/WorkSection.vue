<script setup lang="ts">
import { projects, archive } from "~/data/projects";

const flagships = projects.filter((p) => p.flagship);
const others = projects.filter((p) => !p.flagship);
const isInternal = (href: string) => href.startsWith("#");
const num = (slug: string) => String(projects.findIndex((p) => p.slug === slug) + 1).padStart(2, "0");
</script>

<template>
  <section id="work" class="section border-t border-line" aria-labelledby="work-title">
    <div class="wrap">
      <SectionHead index="04" label="Selected work">
        <template #title><span id="work-title">Things I’ve <em class="accent">shipped.</em></span></template>
        Two products I’m building for the long haul, and a few I built for teams, for clients, and to learn.
      </SectionHead>

      <!-- Flagships: the products I maintain. They alternate sides. -->
      <article
        v-for="(flagship, fi) in flagships"
        :key="flagship.slug"
        v-reveal
        class="plaque flagship relative overflow-hidden !p-0"
        :class="fi ? 'mt-5' : ''"
      >
        <div class="lattice !opacity-[0.05]" aria-hidden="true"></div>
        <div class="relative grid grid-cols-1 items-center gap-10 p-6 sm:p-10 lg:grid-cols-12 lg:gap-14 lg:p-14">
          <div class="lg:col-span-6" :class="fi % 2 ? 'lg:order-2' : ''">
            <p class="eyebrow">
              <span class="bead" aria-hidden="true"></span>
              <span>{{ num(flagship.slug) }} — {{ flagship.kicker }}</span>
            </p>
            <h3 class="mt-5 font-display text-[clamp(2.6rem,6vw,4.6rem)] font-medium leading-none tracking-[-0.04em] text-ink">
              {{ flagship.name }}
            </h3>
            <p class="mt-3 font-mono text-[0.78rem] uppercase tracking-[0.12em] text-muted">{{ flagship.role }} · {{ flagship.year }}</p>
            <p class="mt-6 text-[1.02rem] text-ink2">{{ flagship.blurb }}</p>
            <ul class="mt-6 flex flex-wrap gap-1.5" aria-label="Built with">
              <li v-for="s in flagship.stack" :key="s" class="chip">{{ s }}</li>
            </ul>
            <div class="mt-8 flex flex-wrap gap-3">
              <a
                v-for="(l, i) in flagship.links"
                :key="l.href"
                :href="l.href"
                :target="isInternal(l.href) ? undefined : '_blank'"
                :rel="isInternal(l.href) ? undefined : 'noopener'"
                class="btn btn-sm"
                :class="i === 0 ? 'btn-primary' : 'btn-ghost'"
              >
                {{ l.label }}
                <Icon :name="isInternal(l.href) ? 'arrow-down' : 'arrow-up-right'" :class="isInternal(l.href) ? 'nudge-y' : 'nudge-xy'" />
                <span v-if="!isInternal(l.href)" class="sr-only">(opens in a new tab)</span>
              </a>
            </div>
          </div>

          <div class="lg:col-span-6" :class="fi % 2 ? 'lg:order-1' : ''">
            <div class="rounded-2xl border border-line bg-bg/70 p-4 sm:p-6">
              <ProjectArt :slug="flagship.slug" />
            </div>
            <p v-if="flagship.tagline" class="mt-4 text-center font-mono text-[0.72rem] uppercase tracking-[0.14em] text-muted">
              {{ flagship.tagline }}
            </p>
          </div>
        </div>
      </article>

      <!-- The rest -->
      <div class="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
        <article v-for="(p, i) in others" :key="p.slug" v-reveal:[i*90] class="card flex flex-col">
          <div class="rounded-xl border border-line bg-bg2/70 p-3">
            <ProjectArt :slug="p.slug" />
          </div>
          <p class="eyebrow mt-6">
            <span class="bead bead-brass" aria-hidden="true"></span>
            <span>{{ num(p.slug) }} — {{ p.kicker }}</span>
          </p>
          <h3 class="h-card mt-3">{{ p.name }}</h3>
          <p class="mt-1 font-mono text-[0.72rem] uppercase tracking-[0.1em] text-muted">
            {{ p.role }}<template v-if="p.year"> · {{ p.year }}</template>
          </p>
          <p class="mt-4 text-[0.97rem] text-ink2">{{ p.blurb }}</p>
          <ul class="mt-5 flex flex-wrap gap-1.5" aria-label="Built with">
            <li v-for="s in p.stack" :key="s" class="chip">{{ s }}</li>
          </ul>
          <div v-if="p.links.length" class="mt-auto flex flex-wrap gap-x-5 gap-y-2 pt-6">
            <a
              v-for="l in p.links"
              :key="l.href"
              :href="l.href"
              :target="isInternal(l.href) ? undefined : '_blank'"
              :rel="isInternal(l.href) ? undefined : 'noopener'"
              class="link-u inline-flex items-center gap-1.5 text-[0.93rem] font-semibold text-ink"
            >
              {{ l.label }} <Icon :name="isInternal(l.href) ? 'arrow-down' : 'arrow-up-right'" size="14" />
              <span v-if="!isInternal(l.href)" class="sr-only">(opens in a new tab)</span>
            </a>
          </div>
        </article>
      </div>

      <div v-reveal class="mt-10 flex flex-wrap items-center gap-x-5 gap-y-3 text-[0.93rem] text-ink2">
        <span class="font-mono text-[0.72rem] uppercase tracking-[0.14em] text-muted">Earlier experiments</span>
        <ul class="flex flex-wrap gap-2">
          <li v-for="a in archive" :key="a.href">
            <a :href="a.href" target="_blank" rel="noopener" class="chip transition hover:border-ink hover:text-ink">
              {{ a.label }} <Icon name="arrow-up-right" size="12" />
              <span class="sr-only">(opens in a new tab)</span>
            </a>
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>
