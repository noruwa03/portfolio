<script setup lang="ts">
import type { Context, MergeTags, Target, Template } from "@maildeno/renderer";
import type { Lang } from "~/utils/highlight";
import { maildeno } from "~/data/maildeno";
import { workshopData } from "~/data/workshop";

const props = defineProps<{
  template: Template | null;
  ready: boolean;
  render: (target: Target, tags: MergeTags, context: Context, minify?: boolean) => Promise<{ output: string; ms: number } | null>;
  live: boolean;
}>();

type Tab = "preview" | "html" | "mjml" | "react-email" | "json";
const tabs: { id: Tab; label: string; lang?: Lang; file: string }[] = [
  { id: "preview", label: "Preview", file: "email preview" },
  { id: "html", label: "HTML", lang: "html", file: "email.html" },
  { id: "mjml", label: "MJML", lang: "mjml", file: "email.mjml" },
  { id: "react-email", label: "React Email", lang: "tsx", file: "email.tsx" },
  { id: "json", label: "JSON", lang: "json", file: "template.json" },
];

const tab = ref<Tab>("preview");
const firstName = ref<string>(workshopData.defaultName);
/** The tag the field fills, written as it appears on the editor canvas. */
const tagLabel = "{{ first_name }}";
const plan = ref<"premium" | "free">("premium");
const device = ref<"desktop" | "mobile">("desktop");

const code = ref("");
const previewHtml = ref("");
const ms = ref<number | null>(null);
const bytes = ref<number | null>(null);
const prodBytes = ref<number | null>(null);
const failure = ref("");
const copied = ref(false);

const online = ref(true);
onMounted(() => {
  online.value = navigator.onLine;
  const on = () => (online.value = true);
  const off = () => (online.value = false);
  window.addEventListener("online", on);
  window.addEventListener("offline", off);
  onBeforeUnmount(() => {
    window.removeEventListener("online", on);
    window.removeEventListener("offline", off);
  });
});

// The template's tags are bare names, so the renderer sorts them by position: `text` for copy, `url` for links.
// An empty field falls back to "there" rather than leaving "Hi , …" behind.
const mergeTags = computed<MergeTags>(() => ({
  text: { ...workshopData.text, first_name: firstName.value.trim() || workshopData.nameFallback },
  url: { ...workshopData.url },
}));
const context = computed<Context>(() => ({ plan: plan.value }));
const byteLength = (s: string) => new TextEncoder().encode(s).length;

let seq = 0;
async function run() {
  if (!props.ready || !props.template) return;
  const my = ++seq;
  failure.value = "";
  try {
    const t = tab.value;
    if (t === "preview") {
      const r = await props.render("html", mergeTags.value, context.value, true);
      if (!r || my !== seq) return;
      previewHtml.value = r.output;
      ms.value = r.ms;
      bytes.value = byteLength(r.output);
      prodBytes.value = null;
    } else if (t === "json") {
      const t0 = performance.now();
      code.value = JSON.stringify(props.template, null, 2);
      ms.value = performance.now() - t0;
      bytes.value = byteLength(code.value);
      prodBytes.value = null;
    } else {
      const r = await props.render(t, mergeTags.value, context.value, false);
      if (!r || my !== seq) return;
      code.value = r.output;
      ms.value = r.ms;
      bytes.value = byteLength(r.output);
      if (t === "html") {
        const min = await props.render("html", mergeTags.value, context.value, true);
        prodBytes.value = min ? byteLength(min.output) : null;
      } else prodBytes.value = null;
    }
  } catch (err) {
    failure.value = err instanceof Error ? err.message : String(err);
  }
}

let debounce: ReturnType<typeof setTimeout> | undefined;
watch(
  () => [props.template, props.ready, tab.value, firstName.value, plan.value] as const,
  () => {
    clearTimeout(debounce);
    debounce = setTimeout(run, 60);
  },
  { immediate: true },
);

const active = computed(() => tabs.find((t) => t.id === tab.value)!);

async function copy() {
  const text = tab.value === "preview" ? previewHtml.value : code.value;
  try {
    await navigator.clipboard.writeText(text);
    copied.value = true;
    setTimeout(() => (copied.value = false), 1800);
  } catch {
    /* clipboard unavailable */
  }
}

function onTabKey(e: KeyboardEvent, i: number) {
  const keys: Record<string, number> = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 };
  if (!(e.key in keys)) return;
  e.preventDefault();
  const next = (keys[e.key]! + tabs.length) % tabs.length;
  tab.value = tabs[next]!.id;
  nextTick(() => document.getElementById(`wt-${tabs[next]!.id}`)?.focus());
}
</script>

<template>
  <div id="workshop-output" class="grid grid-cols-1 gap-6 lg:grid-cols-12">
    <!-- Controls -->
    <aside class="card lg:col-span-4" aria-labelledby="wo-title">
      <p class="eyebrow mb-4"><span class="bead" aria-hidden="true"></span> Rendered locally</p>
      <h3 id="wo-title" class="h-card">Personalise it. Watch it render, live.</h3>
      <p class="mt-3 text-[0.97rem] text-ink2">
        {{ live ? "This is the template in the editor above." : "This is the starter template. Open the page on a desktop to edit it live." }}
        Merge tags and visibility rules are resolved by
        <code class="rounded bg-surface2 px-1.5 py-0.5 text-[0.82em] text-ink">{{ maildeno.packages.renderer.name }}</code>
        — a Rust engine compiled to WebAssembly.
      </p>

      <div class="mt-6 space-y-5">
        <div>
          <label for="wo-name" class="mb-1.5 block font-mono text-[0.72rem] font-medium uppercase tracking-[0.12em] text-muted">
            <code class="normal-case tracking-normal">{{ tagLabel }}</code>
          </label>
          <input
            id="wo-name"
            v-model="firstName"
            type="text"
            autocomplete="off"
            spellcheck="false"
            maxlength="32"
            placeholder="Type your name"
            class="w-full rounded-xl border border-control bg-bg px-4 py-3 text-[1rem] text-ink outline-none transition placeholder:text-muted focus:border-coral focus:ring-2 focus:ring-coral/25"
          />
        </div>

        <fieldset>
          <legend class="mb-1.5 font-mono text-[0.72rem] font-medium uppercase tracking-[0.12em] text-muted">
            <code class="normal-case tracking-normal">context.plan</code> — conditional row
          </legend>
          <div class="grid grid-cols-2 rounded-xl border border-control p-1" role="radiogroup" aria-label="Plan">
            <button
              v-for="p in ['premium', 'free'] as const"
              :key="p"
              type="button"
              role="radio"
              :aria-checked="plan === p"
              class="rounded-lg px-3 py-2 text-[0.92rem] font-semibold capitalize transition"
              :class="plan === p ? 'bg-ink text-bg' : 'text-ink2 hover:bg-surface2'"
              @click="plan = p"
            >
              {{ p }}
            </button>
          </div>
          <p class="mt-2 text-[0.85rem] text-muted">
            Premium shows the “Premium perk” row; Free removes it from the output entirely.
          </p>
        </fieldset>
      </div>

      <dl class="mt-7 grid grid-cols-2 gap-x-4 gap-y-4 border-t border-line pt-5 text-[0.9rem]">
        <div>
          <dt class="text-muted">Render time</dt>
          <dd class="font-mono text-base font-medium text-ink">{{ ms === null ? "—" : formatMs(ms) }}</dd>
        </div>
        <div>
          <dt class="text-muted">{{ tab === "html" ? "Readable size" : "Output size" }}</dt>
          <dd class="font-mono text-base font-medium text-ink">{{ bytes === null ? "—" : formatBytes(bytes) }}</dd>
        </div>
        <div v-if="tab === 'html' && prodBytes !== null" class="col-span-2">
          <dt class="text-muted">Production HTML (minified)</dt>
          <dd class="font-mono text-base font-medium text-ink">{{ formatBytes(prodBytes) }}</dd>
        </div>
      </dl>

      <p
        class="mt-5 flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-[0.86rem]"
        :class="online ? 'bg-bg2 text-ink2' : 'bg-coral/15 text-ink'"
        role="status"
      >
        <Icon :name="online ? 'wifi' : 'wifi-off'" size="16" class="shrink-0 text-coralink" />
        <span v-if="online">Rendering makes no network calls. Switch your Wi-Fi off — it keeps going.</span>
        <span v-else><strong>You’re offline</strong> — and it’s still rendering. That’s the point.</span>
      </p>
    </aside>

    <!-- Viewer -->
    <div class="card flex min-w-0 flex-col !p-0 lg:col-span-8">
      <div class="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
        <div role="tablist" aria-label="Output format" class="flex flex-wrap gap-1">
          <button
            v-for="(t, i) in tabs"
            :id="`wt-${t.id}`"
            :key="t.id"
            type="button"
            role="tab"
            :aria-selected="tab === t.id"
            :aria-controls="`wp-${t.id}`"
            :tabindex="tab === t.id ? 0 : -1"
            class="rounded-full px-3.5 py-1.5 text-[0.88rem] font-semibold transition"
            :class="tab === t.id ? 'bg-ink text-bg' : 'text-ink2 hover:bg-surface2'"
            @click="tab = t.id"
            @keydown="onTabKey($event, i)"
          >
            {{ t.label }}
          </button>
        </div>

        <div class="flex items-center gap-2">
          <div v-if="tab === 'preview'" class="flex rounded-full border border-control p-0.5 text-[0.8rem] font-semibold" role="group" aria-label="Preview width">
            <button
              v-for="d in ['desktop', 'mobile'] as const"
              :key="d"
              type="button"
              class="rounded-full px-3 py-1 capitalize transition"
              :class="device === d ? 'bg-ink text-bg' : 'text-ink2'"
              :aria-pressed="device === d"
              @click="device = d"
            >
              {{ d }}
            </button>
          </div>
          <button type="button" class="btn btn-ghost btn-sm !px-3.5 !py-2" :aria-label="`Copy ${active.file}`" @click="copy">
            <Icon :name="copied ? 'check' : 'copy'" size="15" />
            <span aria-live="polite">{{ copied ? "Copied" : "Copy" }}</span>
          </button>
        </div>
      </div>

      <div class="relative min-h-[34rem] flex-1 overflow-hidden rounded-b-[18px]">
        <p v-if="failure" class="absolute inset-0 p-6 font-mono text-sm text-coralink" role="alert">{{ failure }}</p>

        <template v-else-if="!ready || (tab === 'preview' ? !previewHtml : !code)">
          <div class="absolute inset-0 grid place-items-center p-8 text-center text-muted">
            <p class="flex items-center gap-3"><span class="bead animate-pulse"></span> Warming up the WebAssembly engine…</p>
          </div>
        </template>

        <template v-else>
          <div v-show="tab === 'preview'" id="wp-preview" role="tabpanel" aria-labelledby="wt-preview" class="thin-scroll absolute inset-0 overflow-auto bg-bg2 p-4">
            <iframe
              :srcdoc="previewHtml"
              sandbox=""
              title="Rendered email preview"
              class="mx-auto block h-full min-h-[30rem] max-w-full rounded-md bg-white shadow-sm transition-[width] duration-500"
              :style="{ width: device === 'mobile' ? '375px' : '680px' }"
            ></iframe>
          </div>
          <div v-if="tab !== 'preview' && active.lang" :id="`wp-${tab}`" role="tabpanel" :aria-labelledby="`wt-${tab}`" class="absolute inset-0">
            <CodeView :code="code" :lang="active.lang" :label="`${active.file} — rendered output`" />
          </div>
        </template>
      </div>
    </div>
  </div>
</template>
