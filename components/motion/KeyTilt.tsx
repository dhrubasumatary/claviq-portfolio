/** Gentle pointer tilt for the hero key. Sets --tx/--ty (-1..1) on .hero-mark-float; CSS turns them into a transform. */
export function startKeyTilt(): () => void {
  const el = document.querySelector<HTMLElement>(".hero-mark-float");
  const hero = document.getElementById("intro");
  if (!el || !hero) return () => {};
  let raf = 0;
  let nx = 0;
  let ny = 0;
  const apply = () => {
    raf = 0;
    el.style.setProperty("--tx", nx.toFixed(3));
    el.style.setProperty("--ty", ny.toFixed(3));
  };
  const move = (e: PointerEvent) => {
    const r = hero.getBoundingClientRect();
    nx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
    ny = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
    if (!raf) raf = requestAnimationFrame(apply);
  };
  const leave = () => {
    nx = 0;
    ny = 0;
    if (!raf) raf = requestAnimationFrame(apply);
  };
  hero.addEventListener("pointermove", move, { passive: true });
  hero.addEventListener("pointerleave", leave);
  return () => {
    hero.removeEventListener("pointermove", move);
    hero.removeEventListener("pointerleave", leave);
    if (raf) cancelAnimationFrame(raf);
    el.style.removeProperty("--tx");
    el.style.removeProperty("--ty");
  };
}
