/**
 * State behind the "Personalise it" form: what the visitor typed for every merge tag, which tags the template uses
 * right now, and the `mergeTags` object the renderer is called with.
 *
 * `mergeTags` is debounced (see TYPING_DEBOUNCE_MS), so holding a key down does not call the renderer once per
 * letter. `flush()` skips the wait for the moments that should feel instant: leaving a field, pressing Enter, Reset.
 */
import type { MergeTags } from "@maildeno/renderer";
import type { Ref } from "vue";
import {
  MERGE_TAGS,
  TAG_GROUPS,
  TYPING_DEBOUNCE_MS,
  defaultValues,
  fieldFor,
  tagsInTemplate,
  toMergeTags,
  type MergeTagField,
} from "~/data/maildeno/mergeTags";

export function useMergeTags(template: Ref<unknown>, starterKeys: readonly string[] = []) {
  const values = reactive<Record<string, string>>(defaultValues());

  /**
   * Tags the template uses right now, in reading order. Follows the editor as the visitor edits. Until a template has
   * loaded (the static HTML, and the first moments in the browser) it is the starter's own list, so the form is
   * already laid out and nothing jumps when the editor arrives.
   */
  const usedKeys = computed(() => (template.value ? tagsInTemplate(template.value) : [...starterKeys]));
  const usedFields = computed<MergeTagField[]>(() => usedKeys.value.map(fieldFor));

  /** Every other known tag, grouped, for the "More tags" list. */
  const moreGroups = computed(() => {
    const used = new Set(usedKeys.value);
    const rest = MERGE_TAGS.filter((f) => !used.has(f.key));
    return TAG_GROUPS.map((g) => ({ ...g, fields: rest.filter((f) => f.group === g.id) })).filter((g) => g.fields.length);
  });
  const moreCount = computed(() => moreGroups.value.reduce((n, g) => n + g.fields.length, 0));

  // A custom tag a visitor typed into the editor has no value yet: start it empty so the input is controlled.
  watch(
    usedKeys,
    (keys) => {
      for (const key of keys) if (!(key in values)) values[key] = fieldFor(key).sample;
    },
    { immediate: true },
  );

  const { settled, pending, flush } = useDebouncedValue(() => ({ ...values }), TYPING_DEBOUNCE_MS);
  const mergeTags = computed<MergeTags>(() => toMergeTags(settled.value, usedKeys.value));

  function reset() {
    for (const key of Object.keys(values)) delete values[key];
    Object.assign(values, defaultValues());
    flush();
  }

  const isDefault = computed(() => {
    const base = defaultValues();
    return Object.keys(values).every((k) => (base[k] ?? "") === values[k]);
  });

  return { values, usedFields, moreGroups, moreCount, mergeTags, pending, flush, reset, isDefault };
}
