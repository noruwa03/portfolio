<script setup lang="ts">
import { MAX_LENGTH, type MergeTagField } from "~/data/maildeno/mergeTags";

/** One merge-tag field: a label, the tag as it is written in the editor, and a text box. */
const props = defineProps<{ field: MergeTagField; modelValue: string }>();
const emit = defineEmits<{ "update:modelValue": [value: string]; commit: [] }>();

const id = useId();
const tag = computed(() => `{{ ${props.field.key} }}`);
const isUrl = computed(() => props.field.kind === "url");
</script>

<template>
  <div>
    <label :for="id" class="mb-1.5 flex items-baseline justify-between gap-3">
      <span class="text-[0.9rem] font-medium text-ink">{{ field.label }}</span>
      <code class="truncate font-mono text-[0.7rem] text-muted">{{ tag }}</code>
    </label>
    <input
      :id="id"
      :value="modelValue"
      :type="isUrl ? 'url' : 'text'"
      :inputmode="isUrl ? 'url' : 'text'"
      :maxlength="MAX_LENGTH[field.kind]"
      :placeholder="field.placeholder ?? field.sample"
      :data-tag="field.key"
      autocomplete="off"
      autocapitalize="off"
      spellcheck="false"
      class="w-full rounded-xl border border-control bg-bg px-3.5 py-2.5 text-[0.95rem] text-ink outline-none transition placeholder:text-muted focus:border-coral focus:ring-2 focus:ring-coral/25"
      @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
      @blur="emit('commit')"
      @keydown.enter="emit('commit')"
    />
  </div>
</template>
