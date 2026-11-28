/**
 * A copy of a value that only catches up once the source has been quiet for `delay` ms.
 *
 *   const { settled, pending, flush } = useDebouncedValue(() => ({ ...form }), 450);
 *
 * - `settled`  the last value that was allowed through. Watch this instead of the source.
 * - `pending`  true between the first change and the moment `settled` catches up (for a "typing…" hint).
 * - `flush()`  let the latest value through right now (call it on blur, Enter or a Reset button).
 * - A change that leaves the value equal to what is already settled lets nothing through, so typing a letter and
 *   deleting it again costs no work.
 */
import type { Ref } from "vue";

type Source<T> = Ref<T> | (() => T);

const shallowEqual = (a: unknown, b: unknown) => {
  if (Object.is(a, b)) return true;
  if (typeof a !== "object" || typeof b !== "object" || !a || !b) return false;
  const ka = Object.keys(a);
  const kb = Object.keys(b);
  return ka.length === kb.length && ka.every((k) => Object.is((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]));
};

export function useDebouncedValue<T>(source: Source<T>, delay: number) {
  const read = () => (typeof source === "function" ? source() : source.value);
  const settled = shallowRef(read()) as Ref<T>;
  const pending = ref(false);
  let timer: ReturnType<typeof setTimeout> | undefined;

  function commit() {
    clearTimeout(timer);
    timer = undefined;
    pending.value = false;
    const next = read();
    if (!shallowEqual(settled.value, next)) settled.value = next;
  }

  function flush() {
    commit();
  }

  watch(
    read,
    () => {
      pending.value = true;
      clearTimeout(timer);
      timer = setTimeout(commit, delay);
    },
    { deep: true, flush: "sync" },
  );

  onBeforeUnmount(() => clearTimeout(timer));

  return { settled, pending, flush };
}
