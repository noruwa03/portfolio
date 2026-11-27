<script setup lang="ts">
import { maildeno, operators, runtimes, type OperatorKey, type Support } from "~/data/maildeno";
import { profile } from "~/data/profile";

/* ---------- ESP matrix ---------- */
const meaning: Record<Support, { label: string; long: string }> = {
  native: { label: "Native", long: "natively supported" },
  helper: { label: "Needs a helper", long: "requires a registered helper or custom setup" },
  fallback: { label: "Approximated", long: "uses a best-effort approximation — verify before sending" },
  none: { label: "Unsupported", long: "not supported — the rule is dropped from the export" },
};
const levels = Object.keys(meaning) as Support[];

const totals = computed(() => {
  const t: Record<Support, number> = { native: 0, helper: 0, fallback: 0, none: 0 };
  for (const row of maildeno.espMatrix) for (const op of operators) t[row.ops[op.key]]++;
  return t;
});
const cells = computed(() => maildeno.espMatrix.length * operators.length);

const probe = ref<{ esp: string; op: string; level: Support } | null>(null);
const probeText = computed(() =>
  probe.value ? `${probe.value.esp} · “${probe.value.op}” — ${meaning[probe.value.level].long}` : "",
);
function point(esp: string, op: { key: OperatorKey; label: string }, level: Support) {
  probe.value = { esp, op: op.label, level };
}

/* ---------- Size budgets ---------- */
const budgets = computed(() =>
  maildeno.budgets
    .filter((b) => b.bytes !== null && b.limitBytes)
    .map((b) => ({
      ...b,
      pct: Math.min(100, Math.round((b.bytes! / b.limitBytes!) * 100)),
      short: b.name.replace(/\s*\(.*\)$/, ""),
      detail: /\((.*)\)$/.exec(b.name)?.[1] ?? b.file,
    })),
);

/* ---------- Accessibility ---------- */
const a11y = computed(() => {
  const rules = maildeno.a11yRules;
  const criteria = [...new Set(rules.map((r) => r.criterion).filter(Boolean))].sort() as string[];
  return {
    total: rules.length,
    critical: rules.filter((r) => r.severity === "critical").length,
    serious: rules.filter((r) => r.severity === "serious").length,
    criteria,
  };
});

/* ---------- Code sample ---------- */
const sample = `import { render } from "@maildeno/renderer";

const html = await render(template, {
  target: "html", // "mjml" | "react-email"
  mergeTags: { text: { first_name: "Osaze" } },
  context: { plan: "premium" },
});`;
const sampleHtml = highlight(sample, "tsx");
</script>

<template>
  <section id="engineering" class="section border-t border-line bg-bg2/50" aria-labelledby="eng-title">
    <div class="wrap">
      <SectionHead index="02" label="Under the hood">
        <template #title><span id="eng-title">Specs, not <em class="accent">slogans.</em></span></template>
        The matrix, the size budgets and the rule counts below are read out of the published npm packages every time this
        site is built — so they can’t drift from the real thing.
      </SectionHead>

      <div class="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <!-- Matrix -->
        <article v-reveal class="card lg:col-span-12">
          <div class="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div class="max-w-xl">
              <p class="eyebrow mb-4"><span class="bead" aria-hidden="true"></span> Conditional logic</p>
              <h3 class="h-card">One template. {{ maildeno.espMatrix.length }} dialects. Honest about the gaps.</h3>
              <p class="mt-3 text-[0.97rem] text-ink2">
                “Show this block only if…” is written differently in every email platform — and some can’t express it at all.
                Maildeno compiles one rule to each dialect, and says so when a platform can’t keep up.
                {{ totals.none }} of these {{ cells }} cells are unsupported, and the editor flags them instead of hiding them.
              </p>
            </div>
            <ul class="grid shrink-0 grid-cols-2 gap-x-6 gap-y-2 text-[0.85rem] text-ink2" aria-label="Legend">
              <li v-for="l in levels" :key="l" class="flex items-center gap-2.5">
                <span class="sup" :class="`sup-${l}`" aria-hidden="true"></span>
                <span><b class="font-semibold text-ink">{{ totals[l] }}</b> {{ meaning[l].label.toLowerCase() }}</span>
              </li>
            </ul>
          </div>

          <div class="thin-scroll relative mt-7 overflow-x-auto rounded-xl border border-line" role="region" aria-label="Conditional-logic support by dialect and operator" tabindex="0">
            <table class="matrix w-full min-w-[46rem] border-collapse text-left">
              <caption class="sr-only">
                Support level of each visibility-rule operator in each template dialect: native, needs a helper, approximated, or unsupported.
              </caption>
              <thead>
                <tr>
                  <th scope="col" class="sticky left-0 z-[1] bg-surface px-4 py-3 text-left font-mono text-[0.68rem] font-medium uppercase tracking-[0.12em] text-muted">Dialect</th>
                  <th v-for="op in operators" :key="op.key" scope="col" class="px-1 py-3 text-center font-mono text-[0.62rem] font-medium uppercase leading-tight tracking-[0.06em] text-muted">
                    {{ op.label }}
                  </th>
                </tr>
              </thead>
              <tbody @mouseleave="probe = null">
                <tr v-for="row in maildeno.espMatrix" :key="row.id" class="border-t border-line transition-colors hover:bg-surface2/70">
                  <th scope="row" class="sticky left-0 z-[1] bg-surface px-4 py-2 text-[0.88rem] font-medium text-ink">{{ row.label }}</th>
                  <td
                    v-for="op in operators"
                    :key="op.key"
                    class="px-1 py-2 text-center"
                    @mouseenter="point(row.label, op, row.ops[op.key])"
                    @click="point(row.label, op, row.ops[op.key])"
                  >
                    <span class="sup" :class="`sup-${row.ops[op.key]}`" aria-hidden="true"></span>
                    <span class="sr-only">{{ meaning[row.ops[op.key]].label }}</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p class="probe mt-4 min-h-12 font-mono text-[0.78rem] leading-6 text-muted sm:min-h-6" aria-hidden="true">
            <template v-if="probe">{{ probeText }}</template>
            <template v-else>
              <span class="hint-hover">Hover a bead to read what it means.</span>
              <span class="hint-touch">Tap a bead to read what it means. Swipe sideways for all {{ operators.length }} operators.</span>
            </template>
          </p>
        </article>

        <!-- Runtimes + snippet -->
        <article v-reveal:80 class="card lg:col-span-5">
          <p class="eyebrow mb-4"><span class="bead" aria-hidden="true"></span> The renderer</p>
          <h3 class="h-card">One engine, {{ runtimes.length }} runtimes.</h3>
          <p class="mt-3 text-[0.97rem] text-ink2">
            Rendering runs inside an embedded WebAssembly engine, so the output is byte-identical wherever it runs — and it makes zero
            network calls. The edge/browser build adds roughly 90&nbsp;KB brotli-compressed.
          </p>
          <ul class="mt-5 flex flex-wrap gap-2">
            <li v-for="r in runtimes" :key="r" class="chip !text-[0.78rem]">{{ r }}</li>
          </ul>
          <pre class="snippet thin-scroll mt-6" tabindex="0" role="region" aria-label="Example: rendering a template"><code v-html="sampleHtml"></code></pre>
        </article>

        <!-- Budgets -->
        <article v-reveal:140 class="card lg:col-span-7">
          <p class="eyebrow mb-4"><span class="bead" aria-hidden="true"></span> Size budgets</p>
          <h3 class="h-card">Small on purpose.</h3>
          <p class="mt-3 max-w-xl text-[0.97rem] text-ink2">
            The renderer declares a size budget for each entry point in its package config. Here is each file as shipped, measured
            against its limit — the whole WebAssembly engine is under 300&nbsp;KB.
          </p>
          <ul class="mt-6 space-y-5">
            <li v-for="b in budgets" :key="b.file">
              <div class="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
                <span class="text-[0.95rem] font-medium text-ink">{{ b.short }}</span>
                <span class="font-mono text-[0.78rem] text-ink2">
                  {{ formatBytes(b.bytes!) }} <span class="text-muted">of {{ b.limit }}</span>
                </span>
              </div>
              <div class="bar" role="img" :aria-label="`${b.short}: ${formatBytes(b.bytes!)} of a ${b.limit} budget, ${b.pct}% used`">
                <span class="bar-fill" :style="{ width: `${Math.max(b.pct, 2)}%` }"></span>
              </div>
              <p class="mt-1.5 font-mono text-[0.72rem] text-muted">{{ b.detail }}</p>
            </li>
          </ul>
        </article>

        <!-- Accessibility -->
        <article v-reveal class="card lg:col-span-7">
          <div>
            <div class="max-w-xl">
              <p class="eyebrow mb-4"><span class="bead" aria-hidden="true"></span> Accessibility</p>
              <h3 class="h-card">{{ a11y.total }} checks, built into the editor.</h3>
              <p class="mt-3 text-[0.97rem] text-ink2">
                Missing alt text, vague link text, low contrast, skipped headings, a missing language, merge tags with no fallback —
                flagged while you design, not after you send. {{ a11y.critical }} are critical, {{ a11y.serious }} serious, and they map to
                {{ a11y.criteria.length }} WCAG success criteria.
              </p>
            </div>
            <ul class="mt-5 flex flex-wrap gap-1.5" aria-label="WCAG success criteria covered">
              <li class="chip !border-transparent !bg-transparent !pl-0 !text-muted">WCAG</li>
              <li v-for="c in a11y.criteria" :key="c" class="chip !px-2.5 !py-1">{{ c }}</li>
            </ul>
          </div>

          <details class="group mt-6 rounded-xl border border-line">
            <summary class="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-[0.95rem] font-semibold text-ink">
              <span>See all {{ a11y.total }} rules</span>
              <Icon name="arrow-down" size="16" class="transition-transform duration-300 group-open:rotate-180" />
            </summary>
            <ul class="thin-scroll max-h-[22rem] divide-y divide-line overflow-y-auto border-t border-line">
              <li v-for="r in maildeno.a11yRules" :key="r.id" class="flex items-start gap-3 px-4 py-3">
                <span
                  class="mt-0.5 shrink-0 rounded-full px-2 py-0.5 font-mono text-[0.62rem] font-medium uppercase tracking-wider"
                  :class="r.severity === 'critical' ? 'bg-coral/15 text-coralink' : 'bg-brass/20 text-brassink'"
                >{{ r.severity }}</span>
                <div class="min-w-0">
                  <p class="text-[0.92rem] font-medium text-ink">{{ r.name }}</p>
                  <p v-if="r.criterion" class="font-mono text-[0.7rem] text-muted">WCAG {{ r.criterion }}{{ r.level ? ` · Level ${r.level}` : "" }}</p>
                </div>
              </li>
            </ul>
          </details>
        </article>

        <!-- SDKs and docs -->
        <article v-reveal:80 class="card flex flex-col lg:col-span-5">
          <p class="eyebrow mb-4"><span class="bead" aria-hidden="true"></span> Around the packages</p>
          <h3 class="h-card">SDKs, docs, and the boring parts done well.</h3>
          <p class="mt-3 text-[0.97rem] text-ink2">
            Official SDKs for Python, PHP and JavaScript, plus documentation with API references, integration cookbooks and deliverability
            guidance — because a tool other developers build on is only as good as its docs.
          </p>
          <div class="mt-auto flex flex-wrap gap-3 pt-6">
            <a :href="profile.links.maildeno" target="_blank" rel="noopener" class="btn btn-ghost btn-sm">
              maildeno.com <Icon name="arrow-up-right" class="nudge-xy" />
            </a>
            <a :href="profile.links.editorNpm" target="_blank" rel="noopener" class="btn btn-ghost btn-sm">
              npm: editor <Icon name="arrow-up-right" class="nudge-xy" />
            </a>
            <a :href="profile.links.rendererNpm" target="_blank" rel="noopener" class="btn btn-ghost btn-sm">
              npm: renderer <Icon name="arrow-up-right" class="nudge-xy" />
            </a>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* Support beads: the same four states as the editor's own tooltips. */
.hint-touch { display: none; }
@media (hover: none) {
  .hint-hover { display: none; }
  .hint-touch { display: inline; }
}

.sup {
  display: inline-block;
  width: 0.8rem;
  height: 0.8rem;
  border-radius: 999px;
  vertical-align: middle;
}
.sup-native {
  background:
    radial-gradient(circle at 32% 28%, rgb(255 255 255 / 0.85) 0 9%, transparent 11%),
    radial-gradient(circle at 38% 34%, var(--coral-hi), var(--coral) 52%, var(--coral-lo) 100%);
}
.sup-helper {
  background:
    radial-gradient(circle at 32% 28%, rgb(255 255 255 / 0.9) 0 9%, transparent 11%),
    radial-gradient(circle at 38% 34%, var(--brass-hi), var(--brass) 55%, #7a5710 100%);
}
.sup-fallback {
  box-shadow: inset 0 0 0 1.5px var(--brass);
  background: radial-gradient(circle, var(--brass) 0 28%, transparent 32%);
}
.sup-none {
  box-shadow: inset 0 0 0 1px var(--line-strong);
  background: transparent;
  opacity: 0.7;
}
.matrix tbody tr:hover .sup-none {
  opacity: 1;
}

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

.bar {
  height: 0.55rem;
  overflow: hidden;
  background: color-mix(in oklab, var(--ink) 9%, transparent);
  border-radius: 999px;
}
.bar-fill {
  display: block;
  height: 100%;
  background: linear-gradient(90deg, var(--brass), var(--coral));
  border-radius: 999px;
}

summary::-webkit-details-marker {
  display: none;
}
</style>
