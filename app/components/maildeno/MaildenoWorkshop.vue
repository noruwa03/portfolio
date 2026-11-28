<script setup lang="ts">
import { maildeno } from "~/data/maildeno";

const workshop = useMaildenoWorkshop();
const { status, error, template, rendererReady } = workshop;

const stageEl = ref<HTMLElement | null>(null);
const outputEl = ref<HTMLElement | null>(null);
const host = ref<HTMLElement | null>(null);

function launchEditor() {
  if (host.value) workshop.launch(host.value);
}

onMounted(() => {
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  const saveData = !!conn?.saveData;
  const desktop = () => window.matchMedia("(min-width: 1024px)").matches;

  // Nothing heavy loads until the visitor is about to reach it: the editor when its stage is close,
  // the renderer (for phones, or if the stage was skipped) when the output panel is close.
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        if (e.target === stageEl.value) {
          if (desktop() && !saveData) {
            launchEditor();
            io.unobserve(e.target);
          }
        } else {
          workshop.prepareStatic();
          io.unobserve(e.target);
        }
      }
    },
    { rootMargin: "320px 0px" },
  );
  if (stageEl.value) io.observe(stageEl.value);
  if (outputEl.value) io.observe(outputEl.value);
  onBeforeUnmount(() => io.disconnect());
});

const statusText = computed(() => {
  if (status.value === "loading") return "Loading the editor…";
  if (status.value === "ready") return "The editor is ready. Drag blocks from the left panel onto the canvas.";
  if (status.value === "error") return "The editor could not be loaded.";
  return "";
});

const tries = [
  "Drag a block onto the canvas, or edit any text.",
  "Fill in the merge tags under the editor: your name, an order number, a confirmation code, the links.",
  "Flip Premium → Free and watch a whole row disappear.",
  "Open the HTML, MJML and React Email tabs.",
];
</script>

<template>
  <section id="workshop" class="section" aria-labelledby="workshop-title">
    <div class="wrap">
      <SectionHead index="01" label="Maildeno · email">
        <template #title><span id="workshop-title">Don’t take my word for it. <em class="accent">Build an email.</em></span></template>
        That’s the real {{ maildeno.packages.editor.name }} below — the same package you’d
        <code class="rounded bg-surface2 px-1.5 py-0.5 text-[0.85em] text-ink">npm install</code> — wired to the real renderer.
        Every change you make is compiled by Rust running as WebAssembly, right here in your browser.
      </SectionHead>

      <p class="sr-only" role="status" aria-live="polite">{{ statusText }}</p>

      <!-- Desktop: the live editor -->
      <div ref="stageEl" v-reveal.fade class="hidden lg:block">
        <a href="#workshop-output" class="sr-skip">Skip the editor</a>
        <Plaque>
          <div class="stage" :data-status="status">
            <div ref="host" class="editor-host" :aria-hidden="status === 'ready' ? undefined : 'true'"></div>

            <Transition name="poster">
              <div v-if="status !== 'ready'" class="poster">
                <picture class="poster-img">
                  <img src="/images/editor-poster-light.webp" alt="" width="1707" height="1202" class="poster-light" loading="lazy" decoding="async" />
                  <img src="/images/editor-poster-dark.webp" alt="" width="1707" height="1202" class="poster-dark" loading="lazy" decoding="async" />
                </picture>
                <div class="poster-scrim"></div>

                <div class="poster-card">
                  <template v-if="status === 'error'">
                    <p class="font-display text-xl text-ink">The editor didn’t load.</p>
                    <p class="mt-2 max-w-md text-[0.92rem] text-ink2">
                      The renderer below still works. You can retry, or
                      <a :href="`https://github.com/maildeno/editor`" class="link-u font-medium text-ink" target="_blank" rel="noopener">open the project on GitHub</a>.
                    </p>
                    <p v-if="error" class="mt-3 max-w-md break-words font-mono text-xs text-muted">{{ error }}</p>
                    <button type="button" class="btn btn-primary mt-5" @click="launchEditor">Try again</button>
                  </template>
                  <template v-else-if="status === 'loading'">
                    <p class="flex items-center gap-3 font-display text-xl text-ink">
                      <span class="bead animate-pulse" aria-hidden="true"></span> Loading the editor…
                    </p>
                    <p class="mt-2 text-[0.92rem] text-ink2">About half a megabyte of JavaScript and WebAssembly, fetched once.</p>
                  </template>
                  <template v-else>
                    <p class="font-display text-xl text-ink">A full email editor, in this page.</p>
                    <p class="mt-2 max-w-sm text-[0.92rem] text-ink2">It loads on demand so the rest of the site stays light.</p>
                    <button type="button" class="btn btn-primary mt-5" @click="launchEditor">
                      <Icon name="play" /> Launch the live editor
                    </button>
                  </template>
                </div>
              </div>
            </Transition>
          </div>
        </Plaque>

        <ol class="mt-8 grid grid-cols-1 gap-x-8 gap-y-3 text-[0.95rem] text-ink2 md:grid-cols-2 xl:grid-cols-4" aria-label="Things to try">
          <li v-for="(t, i) in tries" :key="t" class="flex gap-3">
            <span class="mt-0.5 font-mono text-xs font-medium text-coralink">0{{ i + 1 }}</span>
            <span>{{ t }}</span>
          </li>
        </ol>
      </div>

      <!-- Smaller screens: the editor is desktop-only, the renderer is not -->
      <div v-reveal class="lg:hidden">
        <Plaque>
          <div class="overflow-hidden rounded-[4px]">
            <picture>
              <img src="/images/editor-poster-light.webp" alt="Screenshot of the Maildeno editor: a list of the template’s layers on the left, the email canvas in the middle and a block palette on the right." width="1707" height="1202" class="poster-light h-auto w-full" loading="lazy" decoding="async" />
              <img src="/images/editor-poster-dark.webp" alt="" aria-hidden="true" width="1707" height="1202" class="poster-dark h-auto w-full" loading="lazy" decoding="async" />
            </picture>
          </div>
        </Plaque>
        <p class="mt-5 max-w-xl text-[0.97rem] text-ink2">
          The drag-and-drop editor needs a screen at least 1024&nbsp;px wide, so here’s a screenshot. The renderer, though, runs
          fine on a phone — try it below.
        </p>
      </div>

      <div ref="outputEl" class="mt-12 lg:mt-14">
        <MaildenoOutput
          :template="template"
          :ready="rendererReady && !!template"
          :render="workshop.render"
          :live="status === 'ready'"
        />
      </div>
    </div>
  </section>
</template>

<style scoped>
.stage {
  position: relative;
  height: clamp(560px, 80vh, 800px);
  overflow: hidden;
  background: var(--surface);
  border-radius: 4px;
}
/*
 * The editor is built to grow with its content and let its container scroll it (its header and tool palette are
 * position:sticky). The stage clips at a fixed height, so this box is the scroller. Not `clip-path` or `contain`
 * on the stage: either one would also clip the editor's full-screen dialogs (Preview) and move its fixed layers.
 */
.editor-host {
  position: absolute;
  inset: 0;
  overflow-x: hidden;
  overflow-y: auto;
}
/* Always-visible, themed scrollbar (Chromium/Safari draw this even when the OS hides overlay scrollbars). */
.editor-host::-webkit-scrollbar {
  width: 12px;
}
.editor-host::-webkit-scrollbar-track {
  background: color-mix(in oklab, var(--line) 60%, transparent);
}
.editor-host::-webkit-scrollbar-thumb {
  background: var(--line-strong);
  border: 3px solid transparent;
  border-radius: 999px;
  background-clip: padding-box;
}
.editor-host::-webkit-scrollbar-thumb:hover {
  background: var(--control);
  background-clip: padding-box;
}
@supports not selector(::-webkit-scrollbar) {
  .editor-host {
    scrollbar-width: thin;
    scrollbar-color: var(--line-strong) transparent;
  }
}
.editor-host :deep(maildeno-editor) {
  display: block;
  width: 100%;
  height: 100%;
}
.poster {
  position: absolute;
  inset: 0;
  z-index: 2;
  display: grid;
  place-items: center;
}
.poster-img,
.poster-img img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 0 0;
}
.poster-scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(to bottom, color-mix(in oklab, var(--bg) 8%, transparent), color-mix(in oklab, var(--bg) 78%, transparent));
  backdrop-filter: blur(1.5px);
}
.poster-card {
  position: relative;
  max-width: 30rem;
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
.poster-leave-active {
  transition: opacity 0.6s ease;
}
.poster-enter-from,
.poster-leave-to {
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
</style>
