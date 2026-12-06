"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { setLenis } from "@/lib/scroll";
import { DUR } from "@/lib/motion";

/**
 * Sets html[data-motion], flips data-in on scroll reveals (IntersectionObserver, CSS owns the motion),
 * and loads Lenis after idle on fine pointers. No GSAP here: it loads with the dither engine.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  // Bumped when Reduce Motion or the pointer type changes mid-session, so Lenis is torn down or started again.
  const [media, setMedia] = useState(0);

  useEffect(() => {
    const qs = ["(prefers-reduced-motion: reduce)", "(hover: hover)"].map((q) => window.matchMedia(q));
    const bump = () => setMedia((n) => n + 1);
    qs.forEach((q) => q.addEventListener("change", bump));
    return () => qs.forEach((q) => q.removeEventListener("change", bump));
  }, []);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const smooth = !reduce && window.matchMedia("(hover: hover)").matches;
    document.documentElement.dataset.motion = reduce ? "reduced" : "ready";
    document.documentElement.style.setProperty("--dur-reveal", `${DUR.reveal}ms`);
    if (!smooth) return;

    let cancelled = false;
    let destroy: (() => void) | null = null;
    const boot = () => {
      import("lenis").then(({ default: Lenis }) => {
        if (cancelled) return;
        const lenis = new Lenis({
          duration: 0.9,
          easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          smoothWheel: true,
          syncTouch: false,
          anchors: false,
          autoRaf: true,
        });
        setLenis(lenis);
        // Keyboard focus movement uses native scrolling, so let Lenis step aside briefly.
        const onKey = (e: KeyboardEvent) => {
          if (e.key !== "Tab") return;
          lenis.stop();
          window.setTimeout(() => lenis.start(), 120);
        };
        window.addEventListener("keydown", onKey);
        destroy = () => {
          window.removeEventListener("keydown", onKey);
          lenis.destroy();
          setLenis(null);
        };
      }).catch(() => undefined); // smooth scroll is optional, native scrolling stays
    };
    const hasIdle = "requestIdleCallback" in window;
    const idle = hasIdle ? window.requestIdleCallback(boot, { timeout: 1500 }) : window.setTimeout(boot, 800);
    return () => {
      cancelled = true;
      if (hasIdle) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
      destroy?.();
    };
  }, [media]);

  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-in])"));
    if (!els.length) return;
    // Reduced motion shows everything as rendered, so nothing is armed.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Fail open: an element takes its hidden start state (data-arm) only once the visitor scrolls and it sits in the
    // band just below the viewport, so anything never scrolled towards (a full-page capture, print, a link preview)
    // stays visible.
    const arm = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          arm.unobserve(e.target);
          if (e.boundingClientRect.top >= window.innerHeight) (e.target as HTMLElement).dataset.arm = "";
        }
      },
      { rootMargin: "0px 0px 60% 0px" },
    );
    let batch: HTMLElement[] = [];
    let timer = 0;
    const flush = () => {
      timer = 0;
      batch.forEach((el, i) => {
        el.style.setProperty("--d", `${i * 90}ms`);
        el.dataset.in = "true";
      });
      batch = [];
    };
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          // Elements already scrolled past (restore, anchor jump) report not intersecting but sit above the root.
          if (!e.isIntersecting && e.boundingClientRect.top >= (e.rootBounds?.top ?? 0)) continue;
          io.unobserve(e.target);
          arm.unobserve(e.target);
          // Not armed means it was never hidden: mark it shown without replaying an entrance.
          if (!("arm" in (e.target as HTMLElement).dataset)) (e.target as HTMLElement).dataset.in = "true";
          else batch.push(e.target as HTMLElement);
        }
        if (batch.length && !timer) timer = window.setTimeout(flush, 50);
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    els.forEach((el) => io.observe(el));
    // Arming waits for the first scroll, so a page that is loaded and captured without scrolling hides nothing.
    const startArming = () => els.forEach((el) => !el.dataset.in && arm.observe(el));
    window.addEventListener("scroll", startArming, { once: true, passive: true });
    return () => {
      window.removeEventListener("scroll", startArming);
      arm.disconnect();
      io.disconnect();
      if (timer) window.clearTimeout(timer);
    };
  }, [pathname]);

  return <>{children}</>;
}
