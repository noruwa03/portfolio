import tailwindcss from "@tailwindcss/vite";
import { profile } from "./app/data/profile";

/**
 * Absolute URL used for canonical links, Open Graph tags, the sitemap and structured data.
 * Order: NUXT_PUBLIC_SITE_URL → the host's own production URL (Netlify, Vercel) → profile.siteUrl.
 */
function resolveSiteUrl(): { url: string; isFallback: boolean } {
  const env = process.env;
  const candidate =
    env.NUXT_PUBLIC_SITE_URL ||
    (env.NETLIFY && env.URL) ||
    (env.VERCEL_PROJECT_PRODUCTION_URL && `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
    "";
  const raw = candidate || profile.siteUrl;
  return { url: /^https?:\/\//i.test(raw) ? raw : `https://${raw}`, isFallback: !candidate };
}
const site = resolveSiteUrl();

export default defineNuxtConfig({
  compatibilityDate: "2026-11-27",
  devtools: { enabled: false },

  css: ["~/assets/css/main.css"],

  // Components live in feature folders (layout/, ui/, hero/, maildeno/, buildcanvas/, …). The folder is for people:
  // with `pathPrefix: false` a component is still used by its file name (<SiteNav />, not <LayoutSiteNav />), so
  // every component name must be unique across folders.
  components: [{ path: "~/components", pathPrefix: false }],

  runtimeConfig: {
    // Where articles are read from at build time (override with NUXT_DEVTO_API).
    devtoApi: "https://dev.to/api",
    public: { siteUrl: site.url },
  },

  app: {
    head: {
      charset: "utf-8",
      viewport: "width=device-width, initial-scale=1",
    },
  },

  vite: {
    plugins: [tailwindcss()],
    build: {
      // The two editors (Maildeno ~1.1 MB, BuildCanvas ~0.4 MB, and Three.js ~1.3 MB, uncompressed) load on demand and are the
      // only chunks above Vite's default 500 kB warning.
      chunkSizeWarningLimit: 1300,
    },
  },

  // <maildeno-editor> and <build-canvas> are real custom elements, not Vue components.
  vue: { compilerOptions: { isCustomElement: (tag: string) => tag.startsWith("maildeno-") || tag === "build-canvas" } },

  typescript: { strict: true },

  hooks: {
    // Fires for real builds only — not `nuxt prepare` (postinstall), typecheck or dev.
    "nitro:build:before"(nitro) {
      if (!nitro.options.dev && site.isFallback && site.url.includes("example.com")) {
        console.warn(
          `\n⚠  No site URL set: canonical links, Open Graph tags, sitemap.xml and robots.txt will point at ${site.url}.\n` +
            "   Build with NUXT_PUBLIC_SITE_URL=https://your-domain.tld, or set `siteUrl` in app/data/profile.ts.\n",
        );
      }
    },

    // The Maildeno editor and renderer, and the BuildCanvas editor with Three.js (about 0.9 MB gzipped together), are loaded
    // on demand, when a visitor nears their section. Without this, Nuxt would prefetch them — and everything only they
    // need — at idle for every single visitor, including phones that can never show an editor.
    "build:manifest"(manifest) {
      const LAZY = /@maildeno\/|@buildcanvas\/|starter-template\.json/;
      const isLazy = (k: string) => LAZY.test(k) || LAZY.test(manifest[k]?.src ?? "");
      const reach = (roots: string[], stopAtLazy: boolean) => {
        const seen = new Set<string>();
        const visit = (k: string) => {
          if (seen.has(k) || !manifest[k] || (stopAtLazy && isLazy(k))) return;
          seen.add(k);
          manifest[k].imports?.forEach(visit);
        };
        roots.forEach(visit);
        return seen;
      };
      const keys = Object.keys(manifest);
      const eager = reach(keys.filter((k) => !isLazy(k) && (manifest[k]?.isEntry || manifest[k]?.isDynamicEntry)), true);
      for (const k of reach(keys.filter(isLazy), false)) {
        if (eager.has(k)) continue;
        manifest[k]!.prefetch = false;
        manifest[k]!.preload = false;
      }
    },
  },

  // One page, prerendered: a static site that can be hosted anywhere.
  routeRules: { "/": { prerender: true } },
  nitro: {
    compressPublicAssets: true,
    prerender: { routes: ["/robots.txt", "/sitemap.xml"], crawlLinks: false },
  },
});
