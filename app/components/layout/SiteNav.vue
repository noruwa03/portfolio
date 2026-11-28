<script setup lang="ts">
import { profile, sections } from "~/data/profile";

const { active } = useScrollState();
const links = sections.filter((s) => s.nav);

const open = ref(false);
const scrolled = ref(false);
const closeBtn = ref<HTMLButtonElement | null>(null);
const menuBtn = ref<HTMLButtonElement | null>(null);
const dialog = ref<HTMLElement | null>(null);

/* While the menu is open the rest of the app is inert: no Tab stops, no clicks, hidden from screen readers. */
function setAppInert(on: boolean) {
  const app = document.getElementById("__nuxt");
  if (app) app.inert = on;
}

onMounted(() => {
  const onScroll = () => (scrolled.value = window.scrollY > 12);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  onBeforeUnmount(() => window.removeEventListener("scroll", onScroll));
});

watch(open, async (v) => {
  document.documentElement.style.overflow = v ? "hidden" : "";
  setAppInert(v);
  if (v) {
    await nextTick();
    closeBtn.value?.focus();
  } else {
    menuBtn.value?.focus({ preventScroll: true });
  }
});

function onKey(e: KeyboardEvent) {
  if (!open.value) return;
  if (e.key === "Escape") {
    open.value = false;
    return;
  }
  if (e.key !== "Tab" || !dialog.value) return;
  // Keep Tab / Shift+Tab cycling inside the dialog.
  const stops = [
    ...dialog.value.querySelectorAll<HTMLElement>(
      "a[href], button:not([disabled])",
    ),
  ];
  const first = stops[0];
  const last = stops[stops.length - 1];
  if (!first || !last) return;
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
}
onMounted(() => window.addEventListener("keydown", onKey));
onBeforeUnmount(() => {
  window.removeEventListener("keydown", onKey);
  document.documentElement.style.overflow = "";
  setAppInert(false);
});
</script>

<template>
  <header
    class="fixed inset-x-0 top-0 z-110 transition-[background-color,border-color,backdrop-filter] duration-300"
    :class="
      scrolled
        ? 'border-b border-line bg-bg/80 backdrop-blur-lg'
        : 'border-b border-transparent'
    "
  >
    <div
      class="wrap flex h-16 items-center justify-between gap-6 md:h-18"
    >
      <a
        href="#top"
        class="group flex items-center gap-3"
        aria-label="Noruwa Obaseki — back to top"
      >
        <img
          src="/favicon.svg"
          alt=""
          width="32"
          height="32"
          class="size-8 transition-transform duration-500 group-hover:rotate-20"
        />
        <span
          class="font-display text-[1.15rem] font-medium tracking-tight text-ink"
          >{{ profile.name.split(" ")[0] }}</span
        >
      </a>

      <nav aria-label="Primary" class="hidden lg:block">
        <ul class="flex items-center gap-1">
          <li v-for="l in links" :key="l.id">
            <a
              :href="`#${l.id}`"
              class="relative rounded-full px-3.5 py-2 text-[0.92rem] font-medium text-ink2 transition-colors hover:text-ink"
              :class="active === l.id ? 'text-ink!' : ''"
              :aria-current="active === l.id ? 'true' : undefined"
            >
              {{ l.label }}
              <span
                class="absolute inset-x-3.5 -bottom-0.5 h-px origin-left bg-coral transition-transform duration-500"
                :class="active === l.id ? 'scale-x-100' : 'scale-x-0'"
              ></span>
            </a>
          </li>
        </ul>
      </nav>

      <div class="flex items-center gap-2.5">
        <ThemeToggle />
        <a
          :href="profile.links.cal"
          target="_blank"
          rel="noopener"
          class="btn btn-primary btn-sm hidden md:inline-flex"
        >
          Book a call
          <Icon name="arrow-up-right" class="nudge-xy" />
        </a>
        <button
          ref="menuBtn"
          type="button"
          class="grid size-10 place-items-center rounded-full border border-line text-ink lg:hidden"
          aria-label="Open menu"
          aria-controls="mobile-menu"
          :aria-expanded="open"
          @click="open = true"
        >
          <Icon name="menu" size="20" />
        </button>
      </div>
    </div>
  </header>

  <Teleport to="body">
    <Transition name="menu">
      <div
        v-if="open"
        id="mobile-menu"
        ref="dialog"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        class="fixed inset-0 z-120 flex flex-col bg-bg"
      >
        <div class="lattice opacity-[0.05]!" aria-hidden="true"></div>
        <div class="wrap relative flex h-16 items-center justify-between">
          <span class="font-display text-[1.15rem] font-medium text-ink">{{
            profile.name
          }}</span>
          <button
            ref="closeBtn"
            type="button"
            class="grid size-10 place-items-center rounded-full border border-line text-ink"
            aria-label="Close menu"
            @click="open = false"
          >
            <Icon name="close" size="20" />
          </button>
        </div>
        <nav
          aria-label="Mobile"
          class="wrap relative mt-6 flex-1 overflow-y-auto"
        >
          <ul class="flex flex-col">
            <li
              v-for="(l, i) in links"
              :key="l.id"
              class="border-b border-line"
            >
              <a
                :href="`#${l.id}`"
                class="flex items-baseline justify-between py-4 font-display text-[2.1rem] font-medium tracking-tight text-ink"
                @click="open = false"
              >
                <span>{{ l.label }}</span>
                <span class="font-mono text-xs tracking-[0.14em] text-muted"
                  >0{{ i + 1 }}</span
                >
              </a>
            </li>
          </ul>
          <div class="mt-8 flex flex-wrap gap-3 pb-10">
            <a
              :href="profile.links.cal"
              target="_blank"
              rel="noopener"
              class="btn btn-primary"
            >
              Book a call <Icon name="arrow-up-right" />
            </a>
            <a :href="profile.links.resume" class="btn btn-ghost" download>
              Résumé <Icon name="download" />
            </a>
          </div>
        </nav>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.menu-enter-active,
.menu-leave-active {
  transition:
    opacity 0.3s ease,
    clip-path 0.5s var(--ease);
}
.menu-enter-from,
.menu-leave-to {
  opacity: 0;
  clip-path: circle(0% at calc(100% - 2.5rem) 2rem);
}
.menu-enter-to,
.menu-leave-from {
  opacity: 1;
  clip-path: circle(150% at calc(100% - 2.5rem) 2rem);
}
</style>
