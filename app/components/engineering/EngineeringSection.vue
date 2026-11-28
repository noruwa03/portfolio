<script setup lang="ts">
import { maildeno } from "~/data/maildeno";
import { buildcanvas } from "~/data/buildcanvas";
import { profile } from "~/data/profile";

/**
 * The Engineering section is a shell: the facts live in the data folders and are read out of the installed npm packages
 * by `npm run sync`, and each product has its own component (MaildenoEngineering, BuildCanvasEngineering).
 */
const packages = [...Object.values(maildeno.packages), buildcanvas.package];

const stats = [
  { value: String(packages.filter((p) => p.license === "MIT").length), label: "MIT-licensed npm packages" },
  { value: String(maildeno.espMatrix.length), label: "conditional-logic dialects" },
  { value: String(maildeno.a11yRules.length), label: "built-in accessibility checks" },
  { value: String(maildeno.packages.renderer.dependencies), label: "runtime dependencies in the renderer" },
];
</script>

<template>
  <section id="engineering" class="section border-t border-line bg-bg2/50" aria-labelledby="eng-title">
    <div class="wrap">
      <SectionHead index="03" label="Under the hood">
        <template #title><span id="eng-title">Specs, not <em class="accent">slogans.</em></span></template>
        Every figure below is read out of the published npm packages each time this site is built — the support matrix, the
        size budgets, the rule counts, the part libraries — so none of it can drift from what you would actually install.
      </SectionHead>

      <StatsRow :items="stats" />
    </div>

    <!-- Maildeno -->
    <div class="wrap mt-20 md:mt-28">
      <EngineeringGroupHead kicker="Maildeno">
        <template #title>Design once, <em class="accent">render anywhere.</em></template>
        A drag-and-drop email editor and a Rust → WebAssembly renderer. The same output in Node, browsers and edge runtimes,
        and no network calls while it renders.
      </EngineeringGroupHead>
    </div>
    <DialectBand />
    <div class="wrap mt-10 md:mt-14">
      <MaildenoEngineering />
    </div>

    <!-- BuildCanvas -->
    <div class="wrap mt-24 md:mt-32">
      <EngineeringGroupHead kicker="BuildCanvas">
        <template #title>Draw the plan. <em class="accent">Get the 3D.</em></template>
        An embeddable editor for buildings, machine parts and well sites: a 2D plan and a live 3D view of the same scene, as a
        Vue component or a web component. These cards are measured from the package on npm.
        <template #actions>
          <a href="#buildcanvas" class="btn btn-ghost btn-sm">
            Try it live <Icon name="arrow-up" class="nudge-up" />
          </a>
          <a :href="profile.links.buildcanvasNpm" target="_blank" rel="noopener" class="btn btn-ghost btn-sm">
            npm: {{ buildcanvas.package.name }} <Icon name="arrow-up-right" class="nudge-xy" />
            <span class="sr-only">(opens in a new tab)</span>
          </a>
        </template>
      </EngineeringGroupHead>
    </div>
    <ComponentBand />
    <div class="wrap mt-10 md:mt-14">
      <BuildCanvasEngineering />
    </div>
  </section>
</template>
