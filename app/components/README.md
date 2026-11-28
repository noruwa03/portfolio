# Components

Components are grouped by what they belong to, so a change to one part of the page stays in one folder.

```
components/
  hero/           HeroSection · HeroPortrait (portrait + role chips) · FocusStrip ("What I'm building")
  maildeno/       MaildenoWorkshop (editor + form) · MaildenoOutput (rendered preview, code tabs)
                  · MergeTagFields (the "Personalise it" form) · MergeTagInput (one field)
  buildcanvas/    BuildCanvasWorkshop (the section) · BuildCanvasStage (the frame around <build-canvas>)
  engineering/    EngineeringSection (the shell) · EngineeringGroupHead · MaildenoEngineering · BuildCanvasEngineering
                  · DialectBand · ComponentBand
  work/           WorkSection · ProjectArt (the small SVG plates)
  experience/     ExperienceSection
  roots/          RootsSection
  writing/        WritingSection
  contact/        ContactSection
  layout/         SiteNav · SiteFooter · ThemeToggle · BeadProgress
  ui/             Shared pieces with no content of their own:
                  SectionHead · SegmentedControl · MarqueeBand · StatsRow · MeterBar · CodeView · Icon · Plaque · Rosette
```

## Rules of thumb

- **One folder per section** of `pages/index.vue`, named after it. A section component is the only thing the page imports
  from that folder; the rest are its parts.
- **A component name must be unique across folders.** `nuxt.config.ts` turns off the folder prefix
  (`pathPrefix: false`), so `components/ui/MeterBar.vue` is used as `<MeterBar />`, not `<UiMeterBar />`. If you add a
  second `Card.vue` somewhere, Nuxt will warn about the clash — give it a more specific name.
- **A piece used by two or more sections goes in `ui/`.** The Engineering section is the example: `MarqueeBand` draws both
  the "One template. 14 dialects." band and the "125 parts. 8 packs." band, `StatsRow` draws the big numbers, and
  `MeterBar` draws every bar. `DialectBand` and `ComponentBand` only decide what goes *into* a band.
- **Components show; composables and data decide.** Behaviour that is not about drawing lives in `app/composables/`
  (`useMergeTags` for the merge-tag form and its typing delay, `useMaildenoWorkshop` for the editor and renderer,
  `useBuildCanvas` for loading the 3D editor). Words and numbers live in `app/data/`. Nothing in a component should need
  editing to change what the site says.
- **Props down, events up.** `MergeTagFields` and `MergeTagInput` only show values and report edits; `useMergeTags` owns the
  state and the debounce. `SegmentedControl` is a generic switch (`v-model` plus a list of options) used for the
  BuildCanvas view and mode.
- **An editor never sits under a transform.** Both live editors use `position: fixed` layers, which a `transform`, `filter`
  or `contain` on any ancestor would break. The sections that hold one use `v-reveal.fade` (opacity only) instead of
  `v-reveal`.

## Where to change things

| To change…                                   | Edit                                                               |
| -------------------------------------------- | ------------------------------------------------------------------ |
| Role chips on the portrait                   | `roles` in `app/data/profile.ts`                                   |
| The stats row and the two marquee bands      | `EngineeringSection.vue` (stats), `DialectBand.vue`, `ComponentBand.vue` |
| A merge tag in the email demo                | one line in `app/data/maildeno/mergeTags.ts`                       |
| How long the preview waits after typing      | `TYPING_DEBOUNCE_MS` in the same file                              |
| The 3D scene, palette or which packs load    | `app/data/buildcanvas/embed.ts`                                    |
| A card in the BuildCanvas engineering block  | `BuildCanvasEngineering.vue` (numbers come from `buildcanvas/generated.json`) |
| Order of sections, nav labels                | `sections` in `app/data/profile.ts` and `app/pages/index.vue`      |
