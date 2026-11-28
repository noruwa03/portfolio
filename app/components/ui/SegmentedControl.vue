<script setup lang="ts" generic="T extends string">
/**
 * A small radio group drawn as a segmented switch: one option is on, arrow keys move between them.
 * Used for the BuildCanvas view and mode; the same look as the plan switch in the Maildeno preview.
 */
const props = defineProps<{
  modelValue: T;
  options: readonly { value: T; label: string }[];
  /** Read out for the group, e.g. "View". */
  label: string;
}>();
const emit = defineEmits<{ "update:modelValue": [value: T] }>();

const refs = ref<HTMLButtonElement[]>([]);

function onKey(e: KeyboardEvent, i: number) {
  const last = props.options.length - 1;
  const to = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: last }[e.key];
  if (to === undefined) return;
  e.preventDefault();
  const next = (to + props.options.length) % props.options.length;
  emit("update:modelValue", props.options[next]!.value);
  nextTick(() => refs.value[next]?.focus());
}
</script>

<template>
  <div
    class="inline-grid rounded-xl border border-control p-1"
    role="radiogroup"
    :aria-label="label"
    :style="{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }"
  >
    <button
      v-for="(o, i) in options"
      :key="o.value"
      :ref="(el) => (refs[i] = el as HTMLButtonElement)"
      type="button"
      role="radio"
      :aria-checked="modelValue === o.value"
      :tabindex="modelValue === o.value ? 0 : -1"
      class="rounded-lg px-3.5 py-2 text-[0.9rem] font-semibold whitespace-nowrap transition"
      :class="modelValue === o.value ? 'bg-ink text-bg' : 'text-ink2 hover:bg-surface2'"
      @click="emit('update:modelValue', o.value)"
      @keydown="onKey($event, i)"
    >
      {{ o.label }}
    </button>
  </div>
</template>
