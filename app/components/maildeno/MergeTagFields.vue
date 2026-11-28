<script setup lang="ts">
import type { MergeTagField, TagGroup } from "~/data/maildeno/mergeTags";

/**
 * The "Personalise it" form: the tags the template uses right now come first, every other tag the editor can insert
 * sits under "More tags". It only shows and edits values; the debounce and the renderer call live in useMergeTags.
 */
defineProps<{
  values: Record<string, string>;
  used: MergeTagField[];
  groups: { id: TagGroup; label: string; fields: MergeTagField[] }[];
  moreCount: number;
  /** True while the visitor is typing and the preview has not caught up yet. */
  pending: boolean;
  canReset: boolean;
}>();

const emit = defineEmits<{ input: [key: string, value: string]; commit: []; reset: [] }>();
</script>

<template>
  <section aria-labelledby="mt-title">
    <div class="flex items-center justify-between gap-3">
      <h4 id="mt-title" class="font-mono text-[0.72rem] font-medium uppercase leading-normal tracking-[0.12em] text-muted">
        Merge tags <span class="text-ink2">· {{ used.length }} in this template</span>
      </h4>
      <button v-if="canReset" type="button" class="link-u shrink-0 text-[0.82rem] font-semibold text-ink2" @click="emit('reset')">
        Reset
      </button>
    </div>

    <div class="mt-3 space-y-3.5" data-testid="used-tags">
      <MergeTagInput
        v-for="f in used"
        :key="f.key"
        :field="f"
        :model-value="values[f.key] ?? ''"
        @update:model-value="emit('input', f.key, $event)"
        @commit="emit('commit')"
      />
    </div>

    <details v-if="moreCount" class="group mt-5 rounded-xl border border-line">
      <summary class="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-[0.92rem] font-semibold text-ink">
        <span>More tags <span class="font-normal text-muted">({{ moreCount }})</span></span>
        <Icon name="arrow-down" size="16" class="transition-transform duration-300 group-open:rotate-180" />
      </summary>
      <div class="thin-scroll max-h-[21rem] space-y-5 overflow-y-auto border-t border-line px-4 py-4">
        <p class="text-[0.85rem] text-muted">
          Every tag the editor can insert. Add one to a text block with the editor’s merge-tag picker and the value you set
          here takes effect in the preview.
        </p>
        <div v-for="g in groups" :key="g.id">
          <p class="mb-2 font-mono text-[0.68rem] font-medium uppercase tracking-[0.12em] text-muted">{{ g.label }}</p>
          <div class="space-y-3.5">
            <MergeTagInput
              v-for="f in g.fields"
              :key="f.key"
              :field="f"
              :model-value="values[f.key] ?? ''"
              @update:model-value="emit('input', f.key, $event)"
              @commit="emit('commit')"
            />
          </div>
        </div>
      </div>
    </details>

    <p class="mt-3 flex items-center gap-2 text-[0.83rem] text-muted" aria-hidden="true">
      <span class="bead shrink-0" :class="pending ? 'animate-pulse' : 'bead-off'"></span>
      <span v-if="pending">Rendering as soon as you pause…</span>
      <span v-else>The preview renders a moment after you stop typing.</span>
    </p>
  </section>
</template>

<style scoped>
summary::-webkit-details-marker {
  display: none;
}
</style>
