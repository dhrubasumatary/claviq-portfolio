"use client";

import { useEffect, useRef } from "react";

/**
 * Live demo for a sample mock. The server renders the final state, so no-JS and reduced motion keep it.
 * With JS and motion allowed, the demo arms just before the mock scrolls in (data-demo="run" hides the [data-s] parts and
 * resets chips to their first state), plays the beats once when the mock is half visible, then removes
 * every demo attribute so the DOM ends exactly as rendered. Hidden parts keep their space, so nothing shifts.
 * The mocks are aria-hidden, so none of this is announced.
 */
export type Beat = readonly [ms: number, run: (root: HTMLElement) => void];

/** Shows every [data-s] part up to and including step n. */
export const show = (root: HTMLElement, n: number) => {
  root.querySelectorAll<HTMLElement>("[data-s]").forEach((el) => {
    if (Number(el.dataset.s) > n) return;
    el.setAttribute("data-on", "");
    el.removeAttribute("data-typing");
  });
};

/** Starts the typing dots on the [data-ty] part that appears at step n. */
export const typing = (root: HTMLElement, n: number) => {
  root.querySelectorAll<HTMLElement>(`[data-ty][data-s="${n}"]`).forEach((el) => el.setAttribute("data-typing", ""));
};

/** Moves a state chip to state i. Chips list their states stacked, so the width never changes. */
export const setChip = (root: HTMLElement, id: string, i: number) => {
  const chip = root.querySelector<HTMLElement>(`[data-chip="${id}"]`);
  if (!chip) return;
  chip.querySelectorAll<HTMLElement>(".cs").forEach((s, k) => s.classList.toggle("cs-on", k === i));
  chip.classList.toggle("chip-live", (chip.dataset.live ?? "").split(",").includes(String(i)));
};

const restoreChips = (root: HTMLElement) =>
  root.querySelectorAll<HTMLElement>("[data-chip]").forEach((c) => setChip(root, c.dataset.chip ?? "", Number(c.dataset.final)));

export function useDemo(beats: readonly Beat[], arm?: (root: HTMLElement) => void) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || typeof IntersectionObserver === "undefined") return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timers: number[] = [];
    const reset = () => {
      root.removeAttribute("data-demo");
      root.querySelectorAll("[data-on],[data-typing],[data-act]").forEach((el) => {
        el.removeAttribute("data-on");
        el.removeAttribute("data-typing");
        el.removeAttribute("data-act");
      });
      root.style.removeProperty("--fx");
      root.style.removeProperty("--fy");
      if (!root.getAttribute("style")) root.removeAttribute("style");
      restoreChips(root);
    };

    // Arm only when the mock is about to scroll in, so page load pays nothing and the hidden state is
    // already painted before the mock is visible. Then play once at 55% visible. If the mock leaves the
    // near zone before it played (an anchor jump past it), disarm so it is never left blank.
    let play: IntersectionObserver | undefined;
    let armed = false;
    let started = false;
    let giveUp = 0;
    const near = new IntersectionObserver(
      (entries) => {
        if (started) return;
        const inside = entries[entries.length - 1].isIntersecting;
        if (!inside) {
          if (!armed) return;
          armed = false;
          play?.disconnect();
          reset();
          return;
        }
        if (armed) return;
        armed = true;
        root.querySelectorAll<HTMLElement>("[data-chip]").forEach((c) => setChip(root, c.dataset.chip ?? "", 0));
        arm?.(root);
        root.setAttribute("data-demo", "run");
        play?.disconnect();
        play = new IntersectionObserver(
          (hits) => {
            if (!hits.some((e) => e.isIntersecting)) return;
            play?.disconnect();
            near.disconnect();
            clearTimeout(giveUp);
            started = true;
            let last = 0;
            for (const [ms, run] of beats) {
              last = Math.max(last, ms);
              timers.push(window.setTimeout(() => run(root), ms));
            }
            timers.push(window.setTimeout(reset, last + 700));
          },
          { threshold: 0.55 },
        );
        // On phones the well crops tall mocks, so the mock itself may never be 55% visible. Watch the well.
        play.observe(root.closest<HTMLElement>("[data-preview]") ?? root);
        // Never leave a mock hidden: if it is not watched within 6 s of arming, show the finished state.
        giveUp = window.setTimeout(() => {
          if (started) return;
          armed = false;
          play?.disconnect();
          reset();
        }, 6000);
      },
      { rootMargin: "25% 0px" },
    );
    // A mock below the fold arms only after the first scroll, so a page captured without scrolling shows every mock
    // finished. A mock already on screen at load plays straight away.
    const r = root.getBoundingClientRect();
    const onScreen = r.top < window.innerHeight && r.bottom > 0;
    const watch = () => near.observe(root);
    if (onScreen || window.scrollY > 0) watch();
    else window.addEventListener("scroll", watch, { once: true, passive: true });

    return () => {
      window.removeEventListener("scroll", watch);
      near.disconnect();
      play?.disconnect();
      timers.forEach(clearTimeout);
      clearTimeout(giveUp);
      reset();
    };
    // beats and arm are module-level constants in every mock, so this runs once
  }, [beats, arm]);

  return ref;
}
