# Noruwa Obaseki — portfolio

A statically generated portfolio built with **Nuxt 4**, **Vue 3**, **Tailwind CSS 4** and TypeScript.

The hook is two working demos instead of screenshots, both running in the visitor's browser with no server involved:

- **Maildeno** — the real [`@maildeno/editor`](https://www.npmjs.com/package/@maildeno/editor), with what you build rendered
  by the real [`@maildeno/renderer`](https://www.npmjs.com/package/@maildeno/renderer) (Rust compiled to WebAssembly). Every
  merge tag in the email is a field you can fill in.
- **BuildCanvas** — the real [`@buildcanvas/editor`](https://www.npmjs.com/package/@buildcanvas/editor), opened on a Benin
  modern house, as a read-only 3D viewer (Explore) or the whole editor (Edit).

The numbers in the "Under the hood" section (support matrix, size budgets, rule counts, how many parts and packs
BuildCanvas ships) are read from the installed packages at build time, so they cannot drift from what npm serves.

The look — brass, coral beads and a bead-net lattice — is borrowed from Edo / Benin City craft traditions.

## Quick start

```bash
nvm use          # Node 22 (see .nvmrc). Nuxt 4.7 needs ^22.22.3, ^24.15 or >=26
npm install
npm run dev      # http://localhost:3000
```

| Script                    | What it does                                                                            |
| ------------------------- | --------------------------------------------------------------------------------------- |
| `npm run dev`             | Dev server with hot reload                                                              |
| `npm run generate`        | Static site → `.output/public` (`dist/` on Netlify)                                     |
| `npm run build`           | Same site, plus a server for hosts that want one (Vercel, Node)                         |
| `npm run preview`         | Serve the last build locally                                                            |
| `npm run typecheck`       | `vue-tsc` over the whole project (strict mode)                                          |
| `npm run sync`            | Refresh both generated data files (runs automatically before dev, build and generate)   |
| `npm run sync:maildeno`   | Only `app/data/maildeno/generated.json`                                                 |
| `npm run sync:buildcanvas`| Only `app/data/buildcanvas/generated.json`                                              |
| `npm run sdk:check`       | Installed vs. latest of `@maildeno/editor`, `@maildeno/renderer` and `@buildcanvas/editor` |
| `npm run sdk:update`      | Install the latest of all three and refresh the generated data                          |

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
5. **`@buildcanvas/editor` 0.1.1 or later.** Version 0.1.0 was published without its `dist/` folder, so the BuildCanvas
   demo cannot load from it. Publish 0.1.1 (the package's `prepack` script now builds before every `npm pack` and
   `npm publish`), then `npm install` here. Until then `npm run sync` prints a warning and keeps the last generated numbers.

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

| File                              | What it controls                                                                                  |
| --------------------------------- | ------------------------------------------------------------------------------------------------- |
| `profile.ts`                      | Name, role and the role chips on the portrait, bio, links, SEO description, and the section list / order |
| `experience.ts`                   | Jobs, education, certifications                                                                  |
| `projects.ts`                     | The cards in "Selected work": Maildeno and BuildCanvas as flagships, then the smaller ones (each gets a small SVG from `ProjectArt.vue`) |
| `roots.ts`                        | Copy for the Roots section                                                                        |
| `maildeno/starter-template.json`  | The email loaded into the live editor (“Harmattan — order shipped”). Its merge tags are written the way the editor writes them — `{{ first_name }}` inside a `data-merge` span, `{{ track_url }}` on the button. The Premium perk row is hidden when `plan` is `free` |
| `maildeno/mergeTags.ts`           | Every merge tag the preview can fill: label, group, sample value, fallback. **Add a tag by adding a line.** Also holds the typing delay (`TYPING_DEBOUNCE_MS`) |
| `maildeno/generated.json`         | **Generated** — don't edit. `npm run sync:maildeno` refreshes it                                  |
| `buildcanvas/embed.ts`            | How the BuildCanvas demo is set up: the scene it opens on, which packs Explore loads, the palette handed to the editor, the storage key |
| `buildcanvas/generated.json`      | **Generated** — don't edit. `npm run sync:buildcanvas` refreshes it                               |

To remove the Roots section: delete `<RootsSection />` from `app/pages/index.vue` and its entry from `sections` in
`profile.ts`. The nav, the bead progress string and the scroll-spy follow the `sections` list.

Colours, fonts and shared styles are in `app/assets/css/main.css` (light and dark tokens live at the top).
Images are in `public/images/`: the portrait (`noruwa.webp` and `.jpg`), the social card (`og.jpg`, 1200×630 — made from
`scripts/og-card.html`, see the comment at the top of that file), two screenshots of the Maildeno editor
(`editor-poster-*.webp`) and two pictures of the 3D house (`buildcanvas-poster-*.webp`). The posters show before an
editor loads and on phones — replace them if an editor's interface or the demo scene changes noticeably.

## The email demo (Maildeno)

`MaildenoWorkshop.vue` holds the editor and the "Personalise it" form; `MaildenoOutput.vue` renders the result. Every tag
the editor can insert (nine of its own, four the starter template defines, and a few more registered by this site) is a
field: the ones the template uses right now come first, the rest sit under "More tags".

- **The renderer is not called per keystroke.** `useMergeTags` keeps what the visitor types in `values` and only copies it
  to `mergeTags` — the object the renderer sees — after `TYPING_DEBOUNCE_MS` (450 ms) without typing. Pressing Enter or
  leaving the field renders at once. `useDebouncedValue` is the small generic helper behind it.
- **To see it working,** `MaildenoOutput` exposes a `data-render-count` attribute on `#workshop-output`: type ten characters
  quickly and it goes up by one, not ten.
- **Add a tag:** one line in `MERGE_TAGS`. The form, the editor's merge-tag picker and the renderer input all read that list.

## The 3D demo (BuildCanvas)

`BuildCanvasWorkshop.vue` is the section; `BuildCanvasStage.vue` is the frame around the `<build-canvas>` element.

- **Scene.** `SCENE` in `app/data/buildcanvas/embed.ts` is either the id of a start scene that ships in the package
  (`"benin-modern-house"`, `"studio"`, `"garden"`, `"drilling"`, … — `getStarters()` lists them) or the path of a scene
  file of your own: export one from the editor (Export → Scene .json), put it in `public/scenes/`, and set
  `SCENE = "/scenes/my-house.json"`.
- **Explore and Edit.** Explore is the viewer: read-only, panels hidden, a switch for 3D / Plan / Plan + 3D, and the oil and
  gas and mechanical packs left out (`EXPLORE_PACKS`) so a house has no well-site buttons. Edit is the whole editor; the
  visitor's changes are kept in their browser (`localStorage`, key `STORAGE_KEY`) for 30 days after the last change, one
  slot, and the "Reset the house" button puts the start scene back.
- **Theme.** The editor gets the site's brass-and-coral palette (`themeTokens`) and follows the site's light / dark switch;
  the editor's own Light / Dark menu drives the site back. It uses the page's own font and loads nothing from a font
  server (`fontUrl: ""`). A scene's own ground colour wins over the theme's, which is why the Benin plot stays sandy in
  dark mode.
- **Scrolling.** A 3D model that takes the wheel (or a swipe) turns a page into a trap. So the page keeps scrolling until
  the visitor clicks the model (mouse), or on a touch screen taps the "Tap to explore the model" overlay (a swipe that
  starts on the model still scrolls the page). Escape, leaving the model, scrolling it away or the Done button gives the
  page back. The logic is in `BuildCanvasStage.vue`.
- **When it loads.** About half a megabyte of JavaScript (gzipped, mostly Three.js) is fetched when the stage nears the
  screen on a ≥ 1024 px display without data-saver. Phones and data-saver visitors get the poster and a "Load the 3D house"
  button. `build:manifest` in `nuxt.config.ts` stops Nuxt from prefetching it for everyone else.

## Updating the SDKs

The editors and the renderer are ordinary dependencies, and everything the page says about them — the version chips, the
dialect matrix, the size budgets, the accessibility counts, the BuildCanvas part and pack counts — is read from whatever is
installed. Updating is one command:

```bash
npm run sdk:check     # installed vs. latest on npm
npm run sdk:update    # install the latest of all three and refresh the generated data
```

`sdk:update` asks for `@latest`, so it also crosses `0.x` minors that `npm update` would not (`^0.4.25` stops at
`0.5.0`). Afterwards skim each package's `CHANGELOG.md` in `node_modules`, run `npm run typecheck`, and open both demos.
To redeploy with the newest SDKs every time, set the host's build command to `npm run sdk:update && npm run generate` —
convenient, but a bad release would then reach the live site, so pin the versions instead if you'd rather review each bump.

## How the editors stay fast

Neither editor is part of the first load, which is about 120 KB of JavaScript (gzipped) plus the site's own fonts. The
Maildeno editor (~1 MB) is fetched when the visitor scrolls near the workshop — or on a button press if their browser asks
to save data — and the renderer when the output panel comes near. BuildCanvas loads as described above. A `build:manifest`
hook in `nuxt.config.ts` stops Nuxt from prefetching any of it. The Maildeno editor needs a 1024 px-wide screen, so
smaller screens get a screenshot and the renderer-only panel instead.

## Good to know

- **Third-party requests.** None on first load, and none from BuildCanvas at all. When the Maildeno editor starts it
  requests its interface font (Satoshi) from Fontshare and the starter template's web fonts (DM Serif Display, Albert
  Sans) from Google Fonts — requests made by the editor package, not by site code. The email the renderer outputs links
  the same Google Fonts stylesheet, as any email with web fonts does. The site's own fonts (Fraunces, Instrument Sans,
  JetBrains Mono) are self-hosted. No analytics, no cookies.
- **The Maildeno stage.** The stage is a scroller (`.editor-host` in `MaildenoWorkshop.vue`): the editor grows to fit its
  content and this container scrolls it, with a visible scrollbar. Keep `transform`, `filter`, `contain` and `clip-path`
  off the stage and its ancestors — they break the editor's `position: fixed` layers (full-screen preview, toasts). The
  same goes for the BuildCanvas stage, so the sections that contain an editor use `v-reveal.fade` (opacity only).
  The nav sits at `z-110` (mobile menu `z-120`, skip link `z-130`): above the editor's sticky header (`z-100`), below
  its modals (`z-9000`). The Maildeno editor's "IF n" visibility badge is also `position: fixed`, so
  `app/utils/keepBadgesInside.ts` hides it while its row is scrolled out of the stage. If a future editor release
  renames that badge's class the guard quietly does nothing — look for the badge floating over the page.
- **Template name.** `template_name` shows in the editor header because the starter is opened by id through the
  editor's storage adapter (`useMaildenoWorkshop.ts`); `setJson` alone swaps the design but leaves the name untouched.
- **Custom elements.** `<maildeno-*>` and `<build-canvas>` are real custom elements, declared in `nuxt.config.ts`
  (`isCustomElement`) so Vue does not try to resolve them. Vue sets a property, not an attribute, whenever the value is not
  a string — which is why options are passed as `topBar`, `insertPanel`, `themeTokens` and `domains`.
- **Accessibility.** Skip links, keyboard-friendly controls, a focus-trapped mobile menu, `prefers-reduced-motion`,
  light and dark themes, and AA contrast for the site's own text. The editors' own interfaces are separate packages.
- **No-JS.** Content is server-rendered; reveal animations only hide things once JavaScript has run.
- **`npm audit`.** It currently reports a moderate `minimatch` advisory inside Nuxt's own build tooling
  (nitropack → archiver). It is build-time only and not part of the generated site, and it clears when Nuxt ships
  the fix. Don't run `npm audit fix --force`: it would downgrade Nuxt.

## Project layout

```
app/
  app.vue, error.vue            Shell, SEO tags, JSON-LD, theme bootstrap
  pages/index.vue               The single page: all sections in order
  components/                   Grouped by feature — see components/README.md
    hero/ maildeno/ buildcanvas/ engineering/ work/ experience/ roots/ writing/ contact/   one folder per section
    layout/                     Nav, footer, theme toggle, bead progress
    ui/                         Shared building blocks (SectionHead, MarqueeBand, StatsRow, MeterBar, …)
  composables/                  useMaildenoWorkshop, useMergeTags, useDebouncedValue, useBuildCanvas, useTheme, useScrollState
  utils/                        Formatting, syntax highlighting, theme bootstrap, keepBadgesInside (see Good to know)
  data/                         All content (see above)
  plugins/reveal.ts             The v-reveal scroll animation
  assets/css/main.css           Tailwind 4 theme tokens and shared styles
scripts/sync-maildeno-data.mjs      Reads the installed Maildeno packages into maildeno/generated.json
scripts/sync-buildcanvas-data.mjs   Reads the installed @buildcanvas/editor into buildcanvas/generated.json
scripts/sdk.mjs                     sdk:check / sdk:update
scripts/og-card.html                The social card, as a page you can screenshot
server/routes/                      robots.txt and sitemap.xml (prerendered)
public/                             Résumé, icons, images, web manifest
```
