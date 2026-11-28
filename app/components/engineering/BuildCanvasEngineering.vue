<script setup lang="ts">
import { buildcanvas, type BuildCanvasEntry } from "~/data/buildcanvas";
import { EXPLORE_PACKS } from "~/data/buildcanvas/embed";

/* ---------- Packs ---------- */
const biggest = Math.max(...buildcanvas.packs.map((p) => p.components));
const packs = buildcanvas.packs.map((p) => ({
  ...p,
  pct: Math.round((p.components / biggest) * 100),
  inDemo: EXPLORE_PACKS.includes(p.id),
}));
const demoPacks = packs.filter((p) => p.inDemo).length;

/* ---------- Ways in ---------- */
const WAYS: Record<BuildCanvasEntry["id"], { name: string; what: string }> = {
  component: { name: "Vue component", what: "For a Vue or Nuxt app that already ships Vue and Three.js." },
  element: { name: "Web component", what: "The same editor as <build-canvas>, for any framework." },
  standalone: { name: "Standalone", what: "One file with Vue and Three.js inside. Nothing else to install." },
  headless: { name: "Headless", what: "Build a scene and export a .glb in Node, with no DOM." },
};
const noDeps = buildcanvas.package.dependencies === 0;
const biggestGzip = Math.max(...buildcanvas.entries.map((e) => e.gzip));
const ways = buildcanvas.entries.map((e) => ({
  ...e,
  ...WAYS[e.id],
  pct: Math.round((e.gzip / biggestGzip) * 100),
  peers: e.peers.length ? `peers: ${e.peers.join(", ")}` : "no peers",
}));

/* ---------- Scene ---------- */
const house = buildcanvas.house;
/** The start scenes that ship in the package, under their own group names (Architecture, Oil and gas, …). */
const starterGroups = Object.entries(
  buildcanvas.starters.reduce<Record<string, string[]>>((groups, s) => {
    (groups[s.group || "Other"] ??= []).push(s.label);
    return groups;
  }, {}),
).map(([name, labels]) => ({ name, labels }));

/* ---------- Embed snippet ---------- */
const embed = `<script type="module">
  import "@buildcanvas/editor/standalone";
<\/script>

<build-canvas
  src="/scenes/benin-modern-house.json"
  layouts="3d"
  readonly
  insert-panel="off"
  detail-panel="off"
  top-bar="off"
  style="display: block; height: 640px"
></build-canvas>`;
const embedHtml = highlight(embed, "html");
</script>

<template>
  <div class="grid grid-cols-1 gap-5 lg:grid-cols-12">
    <!-- Packs -->
    <article v-reveal class="card lg:col-span-7">
      <p class="eyebrow mb-4"><span class="bead" aria-hidden="true"></span> Part libraries</p>
      <h4 class="h-card">{{ buildcanvas.totals.components }} parts in {{ buildcanvas.totals.packs }} packs. Load only what your app needs.</h4>
      <p class="mt-3 max-w-xl text-[0.97rem] text-ink2">
        Each pack is a self-contained library of parts and ready-made templates ({{ buildcanvas.totals.templates }} in all). Pass the
        list of packs you want and the editor shows only those. Explore mode in the demo above loads {{ demoPacks }} of the
        {{ buildcanvas.totals.packs }}, which is why the 3D view of a house has no well-site buttons.
      </p>
      <ul class="mt-6 space-y-4">
        <li v-for="p in packs" :key="p.id">
          <div class="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
            <span class="text-[0.95rem] font-medium text-ink">
              {{ p.label }}
              <span v-if="p.inDemo" class="ml-1.5 align-middle font-mono text-[0.62rem] font-medium uppercase tracking-wider text-brassink">in the demo</span>
            </span>
            <span class="font-mono text-[0.78rem] text-ink2">
              {{ p.components }} <span class="text-muted">parts</span>
              <template v-if="p.templates"> · {{ p.templates }} <span class="text-muted">{{ p.templates === 1 ? "template" : "templates" }}</span></template>
            </span>
          </div>
          <MeterBar :pct="p.pct" :label="`${p.label}: ${p.components} parts and ${p.templates} templates`" />
        </li>
      </ul>
    </article>

    <!-- Ways in -->
    <article v-reveal:80 class="card flex flex-col lg:col-span-5">
      <p class="eyebrow mb-4"><span class="bead" aria-hidden="true"></span> Install</p>
      <h4 class="h-card">Four ways in<template v-if="noDeps">. Zero dependencies</template>.</h4>
      <p class="mt-3 text-[0.97rem] text-ink2">
        {{ buildcanvas.package.name }} has {{ noDeps ? "no" : buildcanvas.package.dependencies }} runtime
        {{ noDeps || buildcanvas.package.dependencies !== 1 ? "dependencies" : "dependency" }}. Vue and Three.js are peers you
        already have, or come bundled in the standalone build.
      </p>
      <ul class="mt-6 space-y-5">
        <li v-for="w in ways" :key="w.id">
          <div class="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
            <span class="text-[0.95rem] font-medium text-ink">{{ w.name }}</span>
            <span class="font-mono text-[0.78rem] text-ink2">{{ formatBytes(w.gzip) }} <span class="text-muted">gzipped</span></span>
          </div>
          <MeterBar :pct="w.pct" :label="`${w.name}: ${formatBytes(w.gzip)} gzipped, ${w.peers}`" />
          <p class="mt-1.5 text-[0.88rem] leading-snug text-ink2">{{ w.what }}</p>
          <p class="mt-0.5 break-words font-mono text-[0.72rem] text-muted">{{ w.specifier }} · {{ w.peers }}</p>
        </li>
      </ul>
      <p class="mt-auto pt-6 text-[0.8rem] leading-snug text-muted">
        Each size is the entry file plus everything it can load, gzipped, measured on the package installed for this build.
      </p>
    </article>

    <!-- One scene -->
    <article v-reveal class="card flex flex-col lg:col-span-5">
      <p class="eyebrow mb-4"><span class="bead" aria-hidden="true"></span> The scene</p>
      <h4 class="h-card">One file draws the plan, the 3D view and the .glb.</h4>
      <p class="mt-3 text-[0.97rem] text-ink2">
        A scene is a plain JSON document: levels, walls and parts with positions and sizes. Every view is drawn from it, so
        they can’t disagree. <template v-if="house">The Benin house in the demo is {{ house.entities }} parts on {{ house.levels }} levels,
        {{ formatBytes(house.bytes) }} as JSON and {{ formatBytes(house.gzip) }} gzipped.</template>
      </p>
      <ul class="mt-6 flex flex-wrap items-center gap-2" aria-label="What one scene file produces">
        <li class="chip !font-mono !text-[0.78rem]">scene.json</li>
        <li class="text-muted" aria-hidden="true"><Icon name="arrow-right" size="16" /></li>
        <li class="chip !text-[0.78rem]">2D plan</li>
        <li class="chip !text-[0.78rem]">3D view</li>
        <li class="chip !font-mono !text-[0.78rem]">.glb</li>
      </ul>

      <div class="mt-auto pt-8">
       <div class="border-t border-line pt-6">
        <p class="font-mono text-[0.7rem] font-medium uppercase tracking-[0.12em] text-muted">
          Ships with {{ buildcanvas.totals.starters }} start scenes
        </p>
        <dl class="mt-4 space-y-3">
          <div v-for="g in starterGroups" :key="g.name" class="flex flex-col gap-1.5 sm:flex-row sm:items-baseline sm:gap-4">
            <dt class="shrink-0 text-[0.85rem] font-medium text-ink sm:w-32">{{ g.name }}</dt>
            <dd class="m-0 flex flex-wrap gap-1.5">
              <span v-for="label in g.labels" :key="label" class="chip !px-2.5 !py-1 !text-[0.74rem]">{{ label }}</span>
            </dd>
          </div>
        </dl>
       </div>
      </div>
    </article>

    <!-- Embed -->
    <article v-reveal:80 class="card lg:col-span-7">
      <p class="eyebrow mb-4"><span class="bead" aria-hidden="true"></span> Embed</p>
      <h4 class="h-card">One tag to put it in a page.</h4>
      <p class="mt-3 max-w-xl text-[0.97rem] text-ink2">
        This is how a 3D-only viewer is set up: no panels, nothing to edit, a scene file from your own site. The editor draws inside a
        shadow root, so your CSS can’t leak in and its CSS can’t leak out. Guides for Vue, Nuxt, React, Next.js, Svelte, Angular and plain HTML ship in the package.
      </p>
      <pre class="snippet thin-scroll mt-6" tabindex="0" role="region" aria-label="Example: a read-only 3D viewer"><code v-html="embedHtml"></code></pre>
      <ul class="mt-6 grid grid-cols-1 gap-x-6 gap-y-3 text-[0.9rem] text-ink2 sm:grid-cols-3">
        <li class="flex gap-2.5"><span class="bead bead-brass mt-1.5" aria-hidden="true"></span><span><b class="font-semibold text-ink">Autosave.</b> Kept in the visitor’s browser for 30 days, one slot.</span></li>
        <li class="flex gap-2.5"><span class="bead bead-brass mt-1.5" aria-hidden="true"></span><span><b class="font-semibold text-ink">Themeable.</b> Light and dark palettes, radius and font.</span></li>
        <li class="flex gap-2.5"><span class="bead bead-brass mt-1.5" aria-hidden="true"></span><span><b class="font-semibold text-ink">Any view.</b> Plan only, 3D only, or both.</span></li>
      </ul>
    </article>
  </div>
</template>

<style scoped>
.snippet {
  margin: 0;
  padding: 1.1rem 1.25rem;
  overflow-x: auto;
  font-size: 0.78rem;
  line-height: 1.75;
  color: var(--ink-2);
  background: var(--bg-2);
  border: 1px solid var(--line);
  border-radius: 12px;
  tab-size: 2;
}
</style>
