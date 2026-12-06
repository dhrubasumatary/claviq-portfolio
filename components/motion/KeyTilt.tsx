/** Gentle pointer tilt for the hero key. Sets --tx/--ty (-1..1) on .hero-mark-float; CSS turns them into a transform. */
export function startKeyTilt(): () => void {
  const el = document.querySelector<HTMLElement>(".hero-mark-float");
  const hero = document.getElementById("intro");
  if (!el || !hero) return () => {};
  let raf = 0;
  let nx = 0;
  let ny = 0;
  let px: number | null = null;
  let py = 0;
  const apply = () => {
    raf = 0;
    el.style.setProperty("--tx", nx.toFixed(3));
    el.style.setProperty("--ty", ny.toFixed(3));
  };
  const aim = () => {
    if (px === null) return;
    const r = hero.getBoundingClientRect();
    nx = Math.max(-1, Math.min(1, ((px - r.left) / r.width) * 2 - 1));
    ny = Math.max(-1, Math.min(1, ((py - r.top) / r.height) * 2 - 1));
    if (!raf) raf = requestAnimationFrame(apply);
  };
  const move = (e: PointerEvent) => {
    px = e.clientX;
    py = e.clientY;
    aim();
  };
  const leave = () => {
    px = null;
    nx = 0;
    ny = 0;
    if (!raf) raf = requestAnimationFrame(apply);
  };
  hero.addEventListener("pointermove", move, { passive: true });
  hero.addEventListener("pointerleave", leave);
  // A still cursor over a scrolling hero keeps the same viewport point, so re-aim on scroll and resize.
  window.addEventListener("scroll", aim, { passive: true });
  window.addEventListener("resize", aim, { passive: true });
  return () => {
    window.removeEventListener("scroll", aim);
    window.removeEventListener("resize", aim);
    hero.removeEventListener("pointermove", move);
    hero.removeEventListener("pointerleave", leave);
    if (raf) cancelAnimationFrame(raf);
    el.style.removeProperty("--tx");
    el.style.removeProperty("--ty");
  };
}
