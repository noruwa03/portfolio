<script setup lang="ts">
import { profile } from "~/data/profile";

const copied = ref(false);
async function copyEmail() {
  try {
    await navigator.clipboard.writeText(profile.email);
    copied.value = true;
    setTimeout(() => (copied.value = false), 2200);
  } catch {
    /* clipboard blocked: the mailto link still works */
  }
}

// Local time, rendered after mount so the static HTML never disagrees with the browser.
const now = ref("");
onMounted(() => {
  const f = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: profile.timezone });
  const tick = () => (now.value = f.format(new Date()));
  tick();
  const id = setInterval(tick, 20_000);
  onBeforeUnmount(() => clearInterval(id));
});

const socials = [
  { label: "GitHub", icon: "github", href: profile.links.github },
  { label: "LinkedIn", icon: "linkedin", href: profile.links.linkedin },
  { label: "X", icon: "x", href: profile.links.x },
  { label: "DEV", icon: "devto", href: profile.links.devto },
];
</script>

<template>
  <section id="contact" class="section relative overflow-hidden border-t border-line" aria-labelledby="contact-title">
    <div class="contact-lattice absolute inset-0" aria-hidden="true">
      <div class="lattice"></div>
      <div class="lattice-lit" style="--mx: 72%; --my: 30%"></div>
    </div>

    <div class="wrap relative">
      <SectionHead index="08" label="Contact">
        <template #title>
          <span id="contact-title">Let’s build something <em class="accent">others can build on.</em></span>
        </template>
        Got a product, a platform, or a stubborn email problem? Tell me about it.
      </SectionHead>

      <div class="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
        <div v-reveal class="lg:col-span-7">
          <p class="font-mono text-[0.74rem] uppercase tracking-[0.14em] text-muted">Write to me</p>
          <a
            :href="`mailto:${profile.email}`"
            class="mail link-u mt-3 inline-block break-all font-display font-medium tracking-[-0.03em] text-ink"
          >
            {{ profile.email }}
          </a>
          <div class="mt-6 flex flex-wrap items-center gap-3">
            <button type="button" class="btn btn-primary" @click="copyEmail">
              <Icon :name="copied ? 'check' : 'copy'" />
              <span aria-live="polite">{{ copied ? "Copied to clipboard" : "Copy address" }}</span>
            </button>
            <a :href="profile.links.cal" target="_blank" rel="noopener" class="btn btn-ghost">
              <Icon name="calendar" /> Book a call <Icon name="arrow-up-right" class="nudge-xy" />
              <span class="sr-only">(opens in a new tab)</span>
            </a>
          </div>
        </div>

        <div v-reveal:120 class="lg:col-span-5">
          <Plaque>
            <div class="rounded-[4px] bg-bg/60 p-6">
              <ul class="grid grid-cols-2 gap-3">
                <li v-for="s in socials" :key="s.label">
                  <a
                    :href="s.href"
                    target="_blank"
                    rel="noopener"
                    class="flex items-center gap-3 rounded-xl border border-line px-4 py-3 text-[0.95rem] font-semibold text-ink transition hover:border-brass hover:bg-surface2"
                  >
                    <Icon :name="s.icon" size="18" />
                    {{ s.label }}
                    <span class="sr-only">(opens in a new tab)</span>
                  </a>
                </li>
              </ul>
              <dl class="mt-5 grid grid-cols-2 gap-4 border-t border-line pt-5 text-[0.9rem]">
                <div>
                  <dt class="text-muted">Based in</dt>
                  <dd class="font-medium text-ink">Nigeria · working worldwide</dd>
                </div>
                <div>
                  <dt class="text-muted">Local time</dt>
                  <dd class="font-mono font-medium text-ink">{{ now || "—" }} <span class="text-muted">WAT</span></dd>
                </div>
              </dl>
            </div>
          </Plaque>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.contact-lattice {
  -webkit-mask-image: linear-gradient(to top, #000 0%, transparent 85%);
  mask-image: linear-gradient(to top, #000 0%, transparent 85%);
}
.mail {
  font-size: clamp(1.45rem, 4.3vw, 3.4rem);
  line-height: 1.1;
}
</style>
