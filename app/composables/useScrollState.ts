import { sections, type SectionId } from "~/data/profile";

/**
 * One shared scroll-spy for the nav and the bead progress string.
 * `useScrollState()` reads; `startScrollSpy()` is called exactly once (app.vue).
 */
export function useScrollState() {
  const active = useState<SectionId>("scroll-active", () => "top");
  /** 0..1 — interpolated between section markers so each bead lines up with its section. */
  const progress = useState<number>("scroll-progress", () => 0);
  return { active, progress };
}

export function startScrollSpy() {
  const { active, progress } = useScrollState();
  let raf = 0;

  const compute = () => {
    raf = 0;
    const line = window.scrollY + window.innerHeight * 0.38;
    const doc = document.documentElement;
    const docEnd = doc.scrollHeight;

    const tops = sections.map((s) => {
      if (s.id === "top") return 0;
      const el = document.getElementById(s.id);
      return el ? el.getBoundingClientRect().top + window.scrollY : Number.POSITIVE_INFINITY;
    });

    let idx = 0;
    for (let i = 0; i < tops.length; i++) if (tops[i]! <= line) idx = i;

    const start = tops[idx]!;
    const end = idx < tops.length - 1 ? tops[idx + 1]! : docEnd;
    const frac = end > start && Number.isFinite(end) ? Math.min(1, Math.max(0, (line - start) / (end - start))) : 0;

    active.value = sections[idx]!.id;
    progress.value = Math.min(1, (idx + frac) / (sections.length - 1));
  };

  const schedule = () => {
    if (!raf) raf = requestAnimationFrame(compute);
  };

  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  window.addEventListener("load", schedule);
  compute();

  return () => {
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", schedule);
    window.removeEventListener("load", schedule);
    if (raf) cancelAnimationFrame(raf);
  };
}
