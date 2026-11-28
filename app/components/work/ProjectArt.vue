<script setup lang="ts">
/** Small hand-drawn "specimen" plates, one per project. Decorative only. */
defineProps<{ slug: string }>();

const bars = [50, 78, 64, 108, 92, 138];
const pts = bars.map((h, i) => ({ x: 55 + i * 52, y: 190 - h }));
const line = pts.map((p) => `${p.x},${p.y}`).join(" ");
</script>

<template>
  <svg viewBox="0 0 400 220" class="art" aria-hidden="true" focusable="false">
    <!-- Maildeno: canvas → engine → three outputs -->
    <g v-if="slug === 'maildeno'">
      <rect x="18" y="26" width="132" height="168" rx="10" class="f-surface s-line" />
      <rect x="30" y="40" width="108" height="26" rx="5" class="f-coral" />
      <rect x="30" y="76" width="84" height="7" rx="3.5" class="f-soft" />
      <rect x="30" y="90" width="108" height="7" rx="3.5" class="f-faint" />
      <rect x="30" y="104" width="96" height="7" rx="3.5" class="f-faint" />
      <rect x="30" y="124" width="64" height="22" rx="11" class="f-brass" />
      <rect x="30" y="158" width="108" height="24" rx="5" class="s-dash" />

      <path d="M150 110H214" class="flow" />
      <path d="M266 110C284 110 284 53 300 53M266 110H300M266 110C284 110 284 167 300 167" class="flow" />

      <g transform="translate(240 110)">
        <path d="M0-26 7-7 26 0 7 7 0 26-7 7-26 0-7-7Z" class="f-surface s-brass" />
        <circle r="15" class="s-brass-dash" />
        <circle r="4.5" class="f-coral" />
      </g>

      <g v-for="(o, i) in ['HTML', 'MJML', 'TSX']" :key="o">
        <rect x="300" :y="36 + i * 57" width="82" height="34" rx="8" class="f-surface s-line" />
        <text x="341" :y="57.5 + i * 57" text-anchor="middle" class="mono">{{ o }}</text>
      </g>
    </g>

    <!-- BuildCanvas: a plan → one scene document → plan, 3D and .glb -->
    <g v-else-if="slug === 'buildcanvas'">
      <rect x="18" y="26" width="132" height="168" rx="10" class="f-surface s-line" />
      <rect x="34" y="42" width="100" height="136" rx="2" class="wall" />
      <path d="M34 98H94M94 98V178M94 130H134" class="wall" />
      <path d="M62 98a16 16 0 0 1 16 16" class="s-dash" />
      <rect x="42" y="50" width="30" height="38" rx="3" class="f-soft" />
      <circle cx="114" cy="68" r="11" class="f-faint" />
      <rect x="104" y="144" width="24" height="26" rx="3" class="f-soft" />
      <rect x="42" y="142" width="40" height="26" rx="3" class="f-faint" />

      <path d="M150 110H214" class="flow" />
      <path d="M266 110C284 110 284 53 300 53M266 110H300M266 110C284 110 284 167 300 167" class="flow" />

      <g transform="translate(240 110)">
        <rect x="-26" y="-19" width="52" height="38" rx="10" class="f-surface s-brass" />
        <circle r="3.4" cx="-10" class="f-coral" />
        <circle r="3.4" cx="0" class="f-brass" />
        <circle r="3.4" cx="10" class="f-soft" />
      </g>

      <g v-for="(o, i) in ['PLAN', '3D', 'GLB']" :key="o">
        <rect x="300" :y="36 + i * 57" width="82" height="34" rx="8" class="f-surface s-line" />
        <text x="341" :y="57.5 + i * 57" text-anchor="middle" class="mono">{{ o }}</text>
      </g>
    </g>

    <!-- IntelliToggle: three feature flags -->
    <g v-else-if="slug === 'intellitoggle'">
      <g v-for="(r, i) in [{ w: 124, on: true }, { w: 92, on: false }, { w: 108, on: true }]" :key="i">
        <rect x="36" :y="38 + i * 56" width="268" height="40" rx="12" class="f-surface s-line" />
        <rect x="52" :y="54 + i * 56" :width="r.w" height="8" rx="4" class="f-soft" />
        <rect x="52" :y="66 + i * 56" :width="r.w * 0.6" height="6" rx="3" class="f-faint" />
        <rect x="236" :y="46 + i * 56" width="56" height="24" rx="12" :class="r.on ? 'f-coral' : 's-line'" />
        <circle :cx="r.on ? 280 : 248" :cy="58 + i * 56" r="9" :class="r.on ? 'f-oncoral' : 'f-faint'" />
      </g>
      <path d="M328 40v140" class="s-dash" />
      <circle cx="352" cy="60" r="6" class="f-brass" />
      <circle cx="352" cy="110" r="6" class="s-line f-surface" />
      <circle cx="352" cy="160" r="6" class="f-coral" />
    </g>

    <!-- Data Insight: bars with a bead trend line -->
    <g v-else-if="slug === 'data-insight'">
      <path v-for="y in [30, 70, 110, 150, 190]" :key="y" :d="`M24 ${y}H376`" class="grid-line" />
      <rect v-for="(h, i) in bars" :key="i" :x="40 + i * 52" :y="190 - h" width="30" :height="h" rx="4" :class="i === bars.length - 1 ? 'f-coral' : 'f-faint'" />
      <polyline :points="line" class="trend" />
      <circle v-for="(p, i) in pts" :key="i" :cx="p.x" :cy="p.y" r="5" class="f-brass" />
    </g>

    <!-- Norw Studio: film frame with a play bead -->
    <g v-else>
      <rect x="40" y="28" width="320" height="164" rx="14" class="f-surface s-line" />
      <rect v-for="i in 12" :key="`t${i}`" :x="52 + (i - 1) * 26" y="36" width="12" height="8" rx="2" class="f-faint" />
      <rect v-for="i in 12" :key="`b${i}`" :x="52 + (i - 1) * 26" y="176" width="12" height="8" rx="2" class="f-faint" />
      <rect x="58" y="58" width="284" height="104" rx="6" class="f-soft" />
      <circle cx="200" cy="110" r="30" class="f-coral" />
      <path d="M192 95v30l26-15z" class="f-oncoral" />
    </g>
  </svg>
</template>

<style scoped>
.art {
  width: 100%;
  height: auto;
}
.f-surface {
  fill: var(--surface);
}
.f-coral {
  fill: var(--coral);
}
.f-oncoral {
  fill: var(--on-coral);
}
.f-brass {
  fill: var(--brass);
}
.f-soft {
  fill: color-mix(in oklab, var(--ink) 22%, transparent);
}
.f-faint {
  fill: color-mix(in oklab, var(--ink) 11%, transparent);
}
.s-line {
  stroke: var(--line-strong);
  stroke-width: 1.2;
}
.s-line:not(.f-surface) {
  fill: none;
}
.s-dash {
  fill: none;
  stroke: var(--line-strong);
  stroke-width: 1.2;
  stroke-dasharray: 4 4;
}
.s-brass {
  stroke: var(--brass);
  stroke-width: 1.4;
}
.s-brass-dash {
  fill: none;
  stroke: var(--brass);
  stroke-width: 1.2;
  stroke-dasharray: 1 3.3;
  stroke-linecap: round;
}
.flow {
  fill: none;
  stroke: var(--brass);
  stroke-width: 1.5;
  stroke-dasharray: 3 4;
}
.mono {
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.04em;
  fill: var(--ink-2);
}
.wall {
  fill: none;
  stroke: var(--ink-2);
  stroke-width: 3;
  stroke-linejoin: round;
  stroke-linecap: round;
}
.grid-line {
  stroke: var(--line);
  stroke-width: 1;
}
.trend {
  fill: none;
  stroke: var(--brass);
  stroke-width: 2;
  stroke-linejoin: round;
}
</style>
