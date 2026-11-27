# Noruwa Obaseki — portfolio

A statically generated portfolio built with **Nuxt 4**, **Vue 3**, **Tailwind CSS 4** and TypeScript.

The hook is a working demo instead of a screenshot: the page embeds the real
[`@maildeno/editor`](https://www.npmjs.com/package/@maildeno/editor) and renders what you build with the real
[`@maildeno/renderer`](https://www.npmjs.com/package/@maildeno/renderer) (Rust compiled to WebAssembly) — in the
visitor's browser, with no server involved. The numbers in the "Under the hood" section (support matrix, size
budgets, accessibility rule count) are read from the installed packages at build time, so they cannot drift.

The look — brass, coral beads and a bead-net lattice — is borrowed from Edo / Benin City craft traditions.

## Quick start

```bash
nvm use          # Node 22 (see .nvmrc). Nuxt 4.7 needs ^22.22.3, ^24.15 or >=26
npm install
npm run dev      # http://localhost:3000
```

| Script               | What it does                                                                     |
| -------------------- | -------------------------------------------------------------------------------- |
| `npm run dev`        | Dev server with hot reload                                                       |
| `npm run generate`   | Static site → `.output/public` (`dist/` on Netlify)                              |
| `npm run build`      | Same site, plus a server for hosts that want one (Vercel, Node)                  |
| `npm run preview`    | Serve the last build locally                                                     |
| `npm run typecheck`  | `vue-tsc` over the whole project (strict mode)                                   |
| `npm run sync:maildeno` | Refresh `app/data/maildeno.generated.json` (runs automatically before dev/build) |
| `npm run sdk:check`  | Installed vs. latest `@maildeno/editor` and `@maildeno/renderer`                 |
| `npm run sdk:update` | Install the latest of both and refresh the generated data                        |

## Before you launch

1. **Site URL.** Canonical links, Open Graph tags, `sitemap.xml` and `robots.txt` need your real domain.
   Netlify and Vercel builds detect it on their own. Anywhere else, build with
   `NUXT_PUBLIC_SITE_URL=https://your-domain.tld` (see `.env.example`) or set `siteUrl` in `app/data/profile.ts`.
   A build without it prints a warning.
2. **Roots section.** The copy in `app/data/roots.ts` is a draft written to fit the site's visual language. Make it
   yours, or remove the section (see below).
3. **Links.** Check `links` in `app/data/profile.ts` — in particular LinkedIn, which differs between your résumé
   and the old site.
4. **Résumé.** Replace `public/Noruwa_Obaseki_Resume.pdf` whenever it changes.

## Deploying

It is a static site, so any static host works.

- **Netlify** — build command `npm run generate`, publish directory `dist`.
- **Vercel** — import the repo; Nuxt is detected automatically.
- **Anything else** — run `npm run generate` and upload `.output/public`.

The Writing section reads your DEV articles **at build time** (visitors make no third-party request). The site is
static, so new articles appear after the next build — set a scheduled rebuild or a deploy hook, for example daily.
If DEV cannot be reached during a build, the section falls back to a link card instead of failing.

## Editing content

Everything personal lives in `app/data/`:

| File                        | What it controls                                                      |
| --------------------------- | --------------------------------------------------------------------- |
| `profile.ts`                | Name, role, bio, links, SEO description, and the section list / order |
| `experience.ts`             | Jobs, education, certifications                                       |
| `projects.ts`               | The cards in "Selected work" (each gets a small SVG from `ProjectArt.vue`) |
| `roots.ts`                  | Copy for the Roots section                                            |
| `starter-template.json`     | The email loaded into the live editor (“Harmattan — order shipped”). Its merge tags are written the way the editor writes them — `{{ first_name }}` inside a `data-merge` span, `{{ track_url }}` on the button. The Premium perk row is hidden when `plan` is `free` |
| `workshop.ts`               | Sample values for that template's merge tags, the default name, and the empty-field fallback |
| `maildeno.generated.json`   | **Generated** — don't edit. `npm run sdk:update` refreshes it                           |

To remove the Roots section: delete `<RootsSection />` from `app/pages/index.vue` and its entry from `sections` in
`profile.ts`. The nav, the bead progress string and the scroll-spy follow the `sections` list.

Colours, fonts and shared styles are in `app/assets/css/main.css` (light and dark tokens live at the top).
Images are in `public/images/`: the portrait (`noruwa.webp` and `.jpg`), the social card (`og.jpg`, 1200×630) and
two screenshots of the editor (`editor-poster-*.webp`) shown before it loads and on phones — replace those if the
editor's interface changes noticeably.

## Updating the Maildeno SDKs

The editor and the renderer are ordinary dependencies, and everything the page says about them — the version chips, the
dialect matrix, the size budgets, the accessibility counts — is read from whatever is installed. Updating is one command:

```bash
npm run sdk:check     # installed vs. latest on npm
npm run sdk:update    # install the latest of both and refresh the generated data
```

`sdk:update` asks for `@latest`, so it also crosses `0.x` minors that `npm update` would not (`^0.4.25` stops at
`0.5.0`). Afterwards skim `node_modules/@maildeno/editor/CHANGELOG.md`, run `npm run typecheck`, and open the workshop.
To redeploy with the newest SDKs every time, set the host's build command to `npm run sdk:update && npm run generate` —
convenient, but a bad release would then reach the live site, so pin the versions instead if you'd rather review each bump.

## How the editor stays fast

The editor (~1 MB) and the WebAssembly renderer are **not** part of the first load. The editor is fetched when the
visitor scrolls near the workshop — or on a button press if their browser asks to save data — and the renderer when the
output panel comes near. A `build:manifest` hook in `nuxt.config.ts` stops Nuxt from prefetching either. The editor
itself needs a 1024 px-wide screen, so smaller screens get a screenshot and the renderer-only panel instead.

## Good to know

- **Third-party requests.** None on first load. When the editor starts it requests its interface font (Satoshi) from
  Fontshare and the starter template's web fonts (DM Serif Display, Albert Sans) from Google Fonts — requests made by
  the editor package, not by site code. The email the renderer outputs links the same Google Fonts stylesheet, as any
  email with web fonts does. The site's own fonts (Fraunces, Instrument Sans, JetBrains Mono) are self-hosted. No
  analytics, no cookies.
- **The editor's stage.** The stage is a scroller (`.editor-host` in `WorkshopSection.vue`): the editor grows to fit its
  content and this container scrolls it, with a visible scrollbar. Keep `transform`, `filter`, `contain` and `clip-path`
  off the stage and its ancestors — they break the editor's `position: fixed` layers (full-screen preview, toasts).
  The nav sits at `z-110` (mobile menu `z-120`, skip link `z-130`): above the editor's sticky header (`z-100`), below
  its modals (`z-9000`). The editor's "IF n" visibility badge is also `position: fixed`, so
  `app/utils/keepBadgesInside.ts` hides it while its row is scrolled out of the stage. If a future editor release
  renames that badge's class the guard quietly does nothing — look for the badge floating over the page.
- **Template name.** `template_name` shows in the editor header because the starter is opened by id through the
  editor's storage adapter (`useWorkshop.ts`); `setJson` alone swaps the design but leaves the name untouched.
- **Accessibility.** Skip links, keyboard-friendly controls, a focus-trapped mobile menu, `prefers-reduced-motion`,
  light and dark themes, and AA contrast for the site's own text. The editor's own interface is a separate package.
- **No-JS.** Content is server-rendered; reveal animations only hide things once JavaScript has run.
- **`npm audit`.** It currently reports a moderate `minimatch` advisory inside Nuxt's own build tooling
  (nitropack → archiver). It is build-time only and not part of the generated site, and it clears when Nuxt ships
  the fix. Don't run `npm audit fix --force`: it would downgrade Nuxt.

## Project layout

```
app/
  app.vue, error.vue          Shell, SEO tags, JSON-LD, theme bootstrap
  pages/index.vue             The single page: all sections in order
  components/                 One component per section, plus small shared pieces
  composables/                useWorkshop (editor + renderer), useTheme, useScrollState
  utils/                      Formatting, syntax highlighting, theme bootstrap, keepBadgesInside (see Good to know)
  data/                       All content (see above)
  assets/css/main.css         Tailwind 4 theme tokens and shared styles
scripts/sync-maildeno-data.mjs   Reads the installed packages into maildeno.generated.json
scripts/sdk.mjs                  sdk:check / sdk:update
server/routes/                   robots.txt and sitemap.xml (prerendered)
public/                          Résumé, icons, images, web manifest
```
