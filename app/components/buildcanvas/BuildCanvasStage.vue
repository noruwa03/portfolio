<script setup lang="ts">
import type { BuildCanvasStatus } from "~/composables/useBuildCanvas";
import {
  EXPLORE_PACKS,
  FONT_FAMILY,
  STORAGE_KEY,
  sceneProps,
  themeTokens,
  type Mode,
  type View,
} from "~/data/buildcanvas/embed";

/**
 * The frame the real <build-canvas> element sits in: the poster and loading card before it arrives, the "click to
 * zoom" guard so the page can still be scrolled with the wheel or a swipe, and the wiring from the page's theme and the
 * Explore / Edit switch to the element's own options.
 */
type Editor = HTMLElement & { resetToStart(): Promise<boolean>; fit(): void };

const props = defineProps<{ status: BuildCanvasStatus; error: string; view: View; mode: Mode }>();
const emit = defineEmits<{
  launch: [];
  restore: [info: { savedAt: number; expiresAt: number }];
  /** The editor has started (and each time Explore / Edit remounts it). */
  ready: [];
}>();

const { theme, set: setTheme } = useTheme();

const stage = ref<HTMLElement | null>(null);
const editor = ref<Editor | null>(null);
const sceneReady = ref(false);
const everReady = ref(false);

/* ---- Keep the page scrollable ------------------------------------------------------------------------------
 * The model zooms with the wheel and turns with a drag. Left alone, that would swallow the page's own scrolling
 * whenever the pointer crossed it. So: the wheel (mouse) or a swipe (touch) belongs to the page until the visitor
 * clicks or taps into the model, and goes back to the page when they leave it, press Escape, or scroll it away.
 */
const armed = ref(false);
const coarse = ref(false);
const hint = ref(false);
let hintTimer: ReturnType<typeof setTimeout> | undefined;

const arm = () => (armed.value = true);
const disarm = () => (armed.value = false);

/** Keyboard focus moving into the model counts as "being in it". The poster's own buttons do not: tapping "Load" must not claim the swipes. */
function onFocusIn(e: FocusEvent) {
  if ((e.target as HTMLElement).closest?.(".poster, .swap, .touch-lock, .done")) return;
  arm();
}

function onWheel(e: WheelEvent) {
  if (armed.value) return;
  e.stopPropagation(); // the model never sees it, so the page scrolls as usual
  // Say why nothing zoomed, but only where a zoom was expected: anywhere in Explore, the 3D canvas in Edit.
  if (props.mode === "explore" || e.composedPath()[0] instanceof HTMLCanvasElement) {
    hint.value = true;
    clearTimeout(hintTimer);
    hintTimer = setTimeout(() => (hint.value = false), 1800);
  }
}
/** A mouse click arms the model at once. A touch does not: a swipe that starts on it must still scroll the page, so only a tap on the overlay arms it. */
function onPointerDown() {
  if (!coarse.value) arm();
}
const onLeave = () => {
  if (!coarse.value) disarm();
};

onMounted(() => {
  coarse.value = window.matchMedia("(hover: none), (pointer: coarse)").matches;
  const io = new IntersectionObserver(([entry]) => entry && !entry.isIntersecting && disarm(), { threshold: 0 });
  if (stage.value) io.observe(stage.value);
  onBeforeUnmount(() => {
    io.disconnect();
    clearTimeout(hintTimer);
  });
});

/* ---- The element's options ---------------------------------------------------------------------------------- */
const attrs = computed(() => {
  const common = { ...sceneProps, theme: theme.value, themeTokens, themeEditor: false, fontUrl: "", fontFamily: FONT_FAMILY };
  if (props.mode === "edit") return { ...common, storageKey: STORAGE_KEY };
  return {
    ...common,
    readonly: true,
    layouts: "plan, split, 3d",
    layout: props.view,
    topBar: "off",
    insertPanel: "off",
    detailPanel: "off",
    domains: EXPLORE_PACKS,
  };
});

function onReady() {
  sceneReady.value = true;
  everReady.value = true;
  emit("ready");
}
function onRestore(e: Event) {
  emit("restore", (e as CustomEvent<[{ savedAt: number; expiresAt: number }]>).detail[0]);
}
/** The editor's own Light / Dark menu drives the whole page, so the two never disagree. */
function onTheme(e: Event) {
  const choice = (e as CustomEvent<[string]>).detail[0];
  if (choice === "light" || choice === "dark") setTheme(choice);
  else if (choice === "system") setTheme(window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
}

// A new element is mounted for each mode (see :key), so until it reports in the old picture must not linger.
watch(
  () => props.mode,
  () => (sceneReady.value = false),
);

defineExpose({
  reset: () => editor.value?.resetToStart() ?? Promise.resolve(false),
});
</script>

<template>
  <div
    ref="stage"
    class="stage"
    :data-status="status"
    :data-ready="sceneReady"
    :data-mode="mode"
    :data-armed="armed"
    @wheel.capture="onWheel"
    @pointerdown.capture="onPointerDown"
    @focusin="onFocusIn"
    @pointerleave="onLeave"
    @keydown.esc="disarm"
  >
    <build-canvas
      v-if="status === 'ready'"
      :key="mode"
      ref="editor"
      class="bc"
      v-bind="attrs"
      @ready="onReady"
      @restore="onRestore"
      @update:theme="onTheme"
    ></build-canvas>

    <!-- Touch: the model only takes swipes after a tap, and gives them back with Done. -->
    <button v-if="coarse && sceneReady && !armed" type="button" class="touch-lock" @click="arm">
      <span class="pill">Tap to explore the model</span>
    </button>
    <button v-if="coarse && sceneReady && armed" type="button" class="btn btn-ghost btn-sm done" @click="disarm">Done</button>

    <Transition name="fade">
      <p v-if="hint && !coarse" class="hint" role="status">Click the model first, then scroll to zoom</p>
    </Transition>

    <!-- Between Explore and Edit -->
    <Transition name="poster">
      <div v-if="everReady && !sceneReady" class="swap" aria-hidden="true">
        <span class="bead animate-pulse"></span>
      </div>
    </Transition>

    <!-- Before the first load -->
    <Transition name="poster">
      <div v-if="!everReady" class="poster">
        <picture class="poster-img">
          <img src="/images/buildcanvas-poster-light.webp" alt="" width="1280" height="800" class="poster-light" loading="lazy" decoding="async" />
          <img src="/images/buildcanvas-poster-dark.webp" alt="" width="1280" height="800" class="poster-dark" loading="lazy" decoding="async" />
        </picture>
        <div class="poster-scrim"></div>

        <div class="poster-card">
          <template v-if="status === 'error'">
            <p class="font-display text-xl text-ink">The 3D editor didn’t load.</p>
            <p class="mt-2 max-w-md text-[0.92rem] text-ink2">
              You can retry, or read about the package on
              <a href="https://www.npmjs.com/package/@buildcanvas/editor" class="link-u font-medium text-ink" target="_blank" rel="noopener">npm</a>.
            </p>
            <p v-if="error" class="mt-3 max-w-md break-words font-mono text-xs text-muted">{{ error }}</p>
            <button type="button" class="btn btn-primary mt-5" @click="emit('launch')">Try again</button>
          </template>
          <template v-else-if="status === 'ready' || status === 'loading'">
            <p class="flex items-center gap-3 font-display text-xl text-ink">
              <span class="bead animate-pulse" aria-hidden="true"></span> Building the house…
            </p>
            <p class="mt-2 text-[0.92rem] text-ink2">About half a megabyte of JavaScript, fetched once, then drawn by your graphics card.</p>
          </template>
          <template v-else>
            <p class="font-display text-xl text-ink">A 3D house, in this page.</p>
            <p class="mt-2 max-w-sm text-[0.92rem] text-ink2">It loads on demand so the rest of the site stays light.</p>
            <button type="button" class="btn btn-primary mt-5" @click="emit('launch')">
              <Icon name="play" /> Load the 3D house
            </button>
          </template>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.stage {
  position: relative;
  height: clamp(440px, 76vh, 760px);
  overflow: hidden;
  background: var(--surface);
  border-radius: 4px;
}
.bc {
  display: block;
  width: 100%;
  height: 100%;
}

.poster,
.swap {
  position: absolute;
  inset: 0;
  z-index: 2;
  display: grid;
  place-items: center;
}
.swap {
  background: color-mix(in oklab, var(--surface) 88%, transparent);
}
.poster-img,
.poster-img img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 50% 50%;
}
.poster-scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(to bottom, color-mix(in oklab, var(--bg) 10%, transparent), color-mix(in oklab, var(--bg) 74%, transparent));
  backdrop-filter: blur(1.5px);
}
.poster-card {
  position: relative;
  max-width: 30rem;
  margin: 1rem;
  padding: 1.75rem 2rem;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  background: color-mix(in oklab, var(--surface) 92%, transparent);
  border: 1px solid var(--line-strong);
  border-radius: 18px;
  box-shadow: var(--shadow);
}
.poster-enter-active,
.poster-leave-active,
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.6s ease;
}
.poster-enter-from,
.poster-leave-to,
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* Poster pair follows the site theme, not the OS setting. */
.poster-dark {
  display: none;
}
:global([data-theme="dark"]) .poster-light {
  display: none;
}
:global([data-theme="dark"]) .poster-dark {
  display: block;
}

.hint {
  position: absolute;
  left: 50%;
  bottom: 1rem;
  z-index: 3;
  transform: translateX(-50%);
  padding: 0.5rem 0.9rem;
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--bg);
  background: var(--ink);
  border-radius: 999px;
  pointer-events: none;
}

.touch-lock {
  position: absolute;
  inset: 0;
  z-index: 3;
  display: grid;
  place-items: end center;
  padding: 1rem;
  background: transparent;
  cursor: pointer;
}
.touch-lock .pill {
  padding: 0.55rem 1rem;
  font-size: 0.88rem;
  font-weight: 600;
  color: var(--bg);
  background: var(--ink);
  border-radius: 999px;
}
.done {
  position: absolute;
  right: 0.75rem;
  top: 0.75rem;
  z-index: 3;
  background: var(--surface);
}
</style>
