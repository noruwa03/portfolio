/**
 * The editor marks every row that has visibility rules with a small "IF n" badge. The badge is
 * `position: fixed`, so unlike the row it is not clipped by the stage: when its row scrolls out of view the badge
 * stays put on screen and floats over whatever is next to the editor (the heading above it, the tips below it).
 *
 * This hides any badge that has left `bounds`, and shows it again when it comes back.
 *
 * It finds the badge by the class the editor gives it (`group/vis`). If a future release renames that class this
 * does nothing, which is the behaviour without it — never a break. Returns a function that stops watching.
 */
export function keepBadgesInside(host: HTMLElement, bounds: HTMLElement): () => void {
  const root = host.shadowRoot;
  if (!root) return () => {};

  let frame = 0;
  const check = () => {
    frame = 0;
    const box = bounds.getBoundingClientRect();
    for (const badge of root.querySelectorAll<HTMLElement>(".group\\/vis")) {
      const r = badge.getBoundingClientRect();
      const inside = r.bottom > box.top && r.top < box.bottom && r.right > box.left && r.left < box.right;
      const want = inside ? "" : "hidden";
      if (badge.style.visibility !== want) badge.style.visibility = want;
    }
  };
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(check);
  };

  // The editor repositions each badge by rewriting its inline style whenever the canvas or the page scrolls, so
  // watching for style changes is enough to stay in step with it; the listeners cover the stage itself moving.
  const observer = new MutationObserver(schedule);
  observer.observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ["style"] });
  window.addEventListener("scroll", schedule, true);
  window.addEventListener("resize", schedule);
  schedule();

  return () => {
    observer.disconnect();
    window.removeEventListener("scroll", schedule, true);
    window.removeEventListener("resize", schedule);
    if (frame) cancelAnimationFrame(frame);
  };
}
