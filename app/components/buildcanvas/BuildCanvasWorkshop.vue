<script setup lang="ts">
import { buildcanvas } from "~/data/buildcanvas";
import { SCENE, SPLIT_MIN_WIDTH, type Mode, type View } from "~/data/buildcanvas/embed";

/**
 * The second live demo: the real @buildcanvas/editor, opened on a Benin modern house. Explore is the viewer you would
 * put on a portfolio (3D, plan, or both, nothing to edit); Edit is the whole editor, with the visitor's changes kept in
 * their browser for 30 days. Nothing heavy loads until the stage is close, and only on a screen that can use it.
 */
const { status, error, launch } = useBuildCanvas();

const view = ref<View>("3d");
const mode = ref<Mode>("explore");
const stageEl = ref<HTMLElement | null>(null);
const stage = ref<{ reset(): Promise<boolean> } | null>(null);
const width = ref(1200);
const restored = ref<{ savedAt: number; expiresAt: number } | null>(null);
const copied = ref(false);

const INSTALL = `npm install ${buildcanvas.package.name}`;

onMounted(() => {
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  const saveData = !!conn?.saveData;
  const desktop = () => window.matchMedia("(min-width: 1024px)").matches;

  // Load when the stage is about to be reached, and only where it is welcome: wide screens, no data saver.
  // Phones and data-saver visitors get the picture and a button instead.
  const io = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting) && desktop() && !saveData) {
        launch();
        io.disconnect();
      }
    },
    { rootMargin: "320px 0px" },
  );
  const ro = new ResizeObserver(([entry]) => entry && (width.value = entry.contentRect.width));
  if (stageEl.value) {
    io.observe(stageEl.value);
    ro.observe(stageEl.value);
  }
  onBeforeUnmount(() => {
    io.disconnect();
    ro.disconnect();
  });
});

const canSplit = computed(() => width.value >= SPLIT_MIN_WIDTH);
const viewOptions = computed<{ value: View; label: string }[]>(() => [
  { value: "3d", label: "3D" },
  { value: "plan", label: "Plan" },
  ...(canSplit.value ? [{ value: "split" as const, label: "Plan + 3D" }] : []),
]);
// "Plan + 3D" needs room; if the column narrows while it is chosen, show the 3D view.
watch(canSplit, (ok) => {
  if (!ok && view.value === "split") view.value = "3d";
});
const modeOptions: { value: Mode; label: string }[] = [
  { value: "explore", label: "Explore" },
  { value: "edit", label: "Edit" },
];
watch(mode, () => (restored.value = null));

const when = (ms: number) => new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(ms);

async function startOver() {
  if (await stage.value?.reset()) restored.value = null;
}

async function copyInstall() {
  try {
    await navigator.clipboard.writeText(INSTALL);
    copied.value = true;
    setTimeout(() => (copied.value = false), 1800);
  } catch {
    /* clipboard blocked: the command is on screen to copy by hand */
  }
}

const facts = computed(() =>
  buildcanvas.house
    ? `${buildcanvas.house.levels} levels and ${buildcanvas.house.entities} components`
    : "three levels and hundreds of components",
);

const statusText = computed(() => {
  if (status.value === "loading") return "Loading the 3D editor…";
  if (status.value === "ready") return "The 3D house is ready. Drag it to look around.";
  if (status.value === "error") return "The 3D editor could not be loaded.";
  return "";
});

const tries = [
  "Drag to orbit. Click the model, then scroll, or press + and −, to zoom.",
  "Switch between 3D, Plan and Plan + 3D.",
  "In 3D, hide the roofs or show one floor at a time to look inside.",
  "Choose Edit, drag in a tree, and come back tomorrow: your changes stay in this browser for 30 days.",
];
</script>

<template>
  <section id="buildcanvas" class="section border-t border-line" aria-labelledby="buildcanvas-title">
    <div class="wrap">
      <SectionHead index="02" label="BuildCanvas · 3D">
        <template #title>
          <span id="buildcanvas-title">A Benin house, <em class="accent">standing in your browser.</em></span>
        </template>
        That’s the real {{ buildcanvas.package.name }} below, the Vue 3 and Three.js package I publish on npm, opened on a
        modern house in the spirit of Benin City: {{ facts }}, each one an object you can select, move and recolour. Orbit it,
        flip to the plan, or switch to Edit and rearrange a wall.
      </SectionHead>

      <p class="sr-only" role="status" aria-live="polite">{{ statusText }}</p>

      <div ref="stageEl" v-reveal.fade>
        <a href="#engineering" class="sr-skip">Skip the 3D model</a>

        <div class="mb-5 flex flex-wrap items-center gap-x-4 gap-y-3">
          <SegmentedControl v-if="mode === 'explore'" v-model="view" :options="viewOptions" label="View" />
          <SegmentedControl v-model="mode" :options="modeOptions" label="Mode" />
          <button v-if="mode === 'edit'" type="button" class="btn btn-ghost btn-sm" @click="startOver">Reset the house</button>

          <button type="button" class="chip install ml-auto" :aria-label="`Copy: ${INSTALL}`" @click="copyInstall">
            <span class="text-muted" aria-hidden="true">$</span> {{ INSTALL }}
            <Icon :name="copied ? 'check' : 'copy'" size="13" />
            <span class="sr-only" aria-live="polite">{{ copied ? "Copied" : "" }}</span>
          </button>
        </div>

        <p
          v-if="mode === 'edit' && restored"
          class="mb-5 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl bg-bg2 px-4 py-3 text-[0.92rem] text-ink2"
          role="status"
        >
          <Icon name="check" size="16" class="shrink-0 text-coralink" />
          <span>
            Welcome back. Your house from <b class="text-ink">{{ when(restored.savedAt) }}</b> is restored and stays in this
            browser until <b class="text-ink">{{ when(restored.expiresAt) }}</b>.
          </span>
          <button type="button" class="link-u font-semibold text-ink" @click="startOver">Start over</button>
        </p>

        <Plaque>
          <BuildCanvasStage
            ref="stage"
            :status="status"
            :error="error"
            :view="view"
            :mode="mode"
            @launch="launch"
            @restore="restored = $event"
          />
        </Plaque>

        <p class="mt-4 font-mono text-[0.74rem] text-muted">
          Scene <code class="text-ink2">{{ SCENE }}</code> · drawn by Three.js in your browser · nothing is sent anywhere
        </p>

        <ol class="mt-8 grid grid-cols-1 gap-x-8 gap-y-3 text-[0.95rem] text-ink2 md:grid-cols-2 xl:grid-cols-4" aria-label="Things to try">
          <li v-for="(t, i) in tries" :key="t" class="flex gap-3">
            <span class="mt-0.5 font-mono text-xs font-medium text-coralink">0{{ i + 1 }}</span>
            <span>{{ t }}</span>
          </li>
        </ol>
      </div>
    </div>
  </section>
</template>

<style scoped>
.install {
  cursor: pointer;
  transition: border-color 0.2s, color 0.2s;
}
.install:hover {
  color: var(--ink);
  border-color: var(--ink);
}
</style>
