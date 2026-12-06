<script setup lang="ts">
import { Analytics } from "@vercel/analytics/nuxt";
import { profile } from "~/data/profile";

const siteUrl = String(useRuntimeConfig().public.siteUrl).replace(/\/$/, "");
const title = `${profile.name} — ${profile.role}`;
const ogImage = `${siteUrl}/images/og.jpg`;

const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  url: `${siteUrl}/`,
  image: `${siteUrl}/images/noruwa.jpg`,
  jobTitle: profile.role,
  description: profile.description,
  email: `mailto:${profile.email}`,
  worksFor: { "@type": "Organization", name: "Maildeno", url: profile.links.maildeno },
  alumniOf: { "@type": "CollegeOrUniversity", name: "University of Benin" },
  knowsAbout: ["Email infrastructure", "Developer tooling", "Rust", "WebAssembly", "Vue.js", "TypeScript", "Three.js", "Web components"],
  sameAs: [profile.links.github, profile.links.linkedin, profile.links.x, profile.links.devto],
};

useHead({
  htmlAttrs: { lang: "en" },
  title,
  meta: [
    { name: "theme-color", content: "#f6efe4" },
    { name: "color-scheme", content: "light dark" },
    { name: "author", content: profile.name },
  ],
  link: [
    { rel: "canonical", href: `${siteUrl}/` },
    { rel: "icon", href: "/favicon.ico", sizes: "48x48" },
    { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
    { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
    { rel: "manifest", href: "/site.webmanifest" },
  ],
  script: [
    { key: "theme-init", innerHTML: themeScript, tagPosition: "head", tagPriority: "critical" },
    { key: "ld-person", type: "application/ld+json", innerHTML: JSON.stringify(person) },
  ],
});

useSeoMeta({
  description: profile.metaDescription,
  ogType: "website",
  ogSiteName: profile.name,
  ogTitle: title,
  ogDescription: profile.metaDescription,
  ogUrl: `${siteUrl}/`,
  ogImage,
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageAlt: `${profile.name} — ${profile.headline}`,
  twitterCard: "summary_large_image",
  twitterTitle: title,
  twitterDescription: profile.metaDescription,
  twitterImage: ogImage,
});

const { init } = useTheme();
let stopSpy: (() => void) | undefined;
onMounted(() => {
  init();
  stopSpy = startScrollSpy();
});
onBeforeUnmount(() => stopSpy?.());
</script>

<template>
  <div>
    <a href="#main" class="sr-skip">Skip to content</a>
    <SiteNav />
    <BeadProgress />
    <main id="main" tabindex="-1" class="outline-none">
      <NuxtPage />
    </main>
    <SiteFooter />
    <Analytics />
  </div>
</template>
