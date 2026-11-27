<script setup lang="ts">
import { profile } from "~/data/profile";

interface Article {
  id: number;
  title: string;
  description: string;
  url: string;
  published_at: string;
  reading_time_minutes: number;
  tag_list: string[] | string;
}

const devUser = new URL(profile.links.devto).pathname.replace(/\//g, "");

/**
 * Fetched once, at build time (the page is prerendered), so visitors make no third-party request.
 * If DEV is unreachable the section quietly falls back to a link — it never breaks the build.
 */
const { data: articles } = await useAsyncData(
  "devto-articles",
  async () => {
    // Only the build/server ever asks DEV; visitors read the prerendered payload.
    if (import.meta.client) return [];
    const devtoApi = String(useRuntimeConfig().devtoApi || "https://dev.to/api");
    try {
      const rows = await $fetch<Article[]>(`${devtoApi}/articles`, {
        query: { username: devUser, per_page: 6 },
        timeout: 8000,
        retry: 0,
      });
      return rows.map((a) => ({
        id: a.id,
        title: a.title,
        description: a.description,
        url: a.url,
        published_at: a.published_at,
        reading_time_minutes: a.reading_time_minutes,
        tags: (Array.isArray(a.tag_list) ? a.tag_list : String(a.tag_list ?? "").split(",")).map((t) => t.trim()).filter(Boolean).slice(0, 3),
      }));
    } catch {
      return [];
    }
  },
  { default: () => [] },
);

const fmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const date = (iso: string) => fmt.format(new Date(iso));
const shown = computed(() => (articles.value ?? []).slice(0, 3));
</script>

<template>
  <section id="writing" class="section border-t border-line bg-bg2/50" aria-labelledby="writing-title">
    <div class="wrap">
      <SectionHead index="06" label="Writing">
        <template #title><span id="writing-title">Notes from the <em class="accent">workbench.</em></span></template>
        Developer-facing articles and SDK documentation, written for the person who has to integrate the thing.
      </SectionHead>

      <div v-if="shown.length" class="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        <article v-for="(a, i) in shown" :key="a.id" v-reveal:[i*70] class="card group flex flex-col">
          <p class="font-mono text-[0.72rem] uppercase tracking-[0.12em] text-muted">
            {{ date(a.published_at) }} · {{ a.reading_time_minutes }} min read
          </p>
          <h3 class="h-card mt-3">
            <a :href="a.url" target="_blank" rel="noopener" class="outline-offset-4 before:absolute before:inset-0 before:content-['']">
              {{ a.title }}<span class="sr-only"> (opens in a new tab)</span>
            </a>
          </h3>
          <p class="mt-3 line-clamp-3 text-[0.95rem] text-ink2">{{ a.description }}</p>
          <ul v-if="a.tags.length" class="mt-5 flex flex-wrap gap-1.5" aria-label="Tags">
            <li v-for="t in a.tags" :key="t" class="chip">#{{ t }}</li>
          </ul>
          <span class="mt-auto inline-flex items-center gap-1.5 pt-6 text-[0.9rem] font-semibold text-ink" aria-hidden="true">
            Read on DEV <Icon name="arrow-up-right" size="14" class="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </article>
      </div>

      <div v-else v-reveal class="card flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
        <div class="max-w-xl">
          <h3 class="h-card">My articles live on DEV.</h3>
          <p class="mt-2 text-[0.97rem] text-ink2">Developer-facing articles, all in one place.</p>
        </div>
        <a :href="profile.links.devto" target="_blank" rel="noopener" class="btn btn-primary shrink-0">
          <Icon name="devto" size="18" /> Read on DEV <Icon name="arrow-up-right" class="nudge-xy" />
          <span class="sr-only">(opens in a new tab)</span>
        </a>
      </div>

      <p v-if="shown.length" v-reveal class="mt-8">
        <a :href="profile.links.devto" target="_blank" rel="noopener" class="link-u inline-flex items-center gap-2 text-[0.95rem] font-semibold text-ink">
          More on DEV <Icon name="arrow-up-right" size="14" /> <span class="sr-only">(opens in a new tab)</span>
        </a>
      </p>
    </div>
  </section>
</template>
