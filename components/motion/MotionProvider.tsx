"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { setLenis } from "@/lib/scroll";
import { DUR } from "@/lib/motion";

/** Mounts Lenis (fine pointers, no reduced motion), sets html[data-motion], and wires scroll reveals. */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(
      {
        reduce: "(prefers-reduced-motion: reduce)",
        smooth: "(prefers-reduced-motion: no-preference) and (hover: hover)",
      },
      (ctx) => {
        const { reduce, smooth } = ctx.conditions as { reduce: boolean; smooth: boolean };
        document.documentElement.dataset.motion = reduce ? "reduced" : "ready";
        if (!smooth) return;

        const lenis = new Lenis({
          duration: 0.9,
          easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          smoothWheel: true,
          syncTouch: false,
          anchors: false,
          autoRaf: false,
        });
        setLenis(lenis);
        lenis.on("scroll", ScrollTrigger.update);
        const tick = (time: number) => lenis.raf(time * 1000);
        gsap.ticker.add(tick);
        // Lenis needs unsmoothed time while it drives scroll. Restored on cleanup.
        gsap.ticker.lagSmoothing(0);
        // Keyboard focus movement uses native scrolling, so let Lenis step aside briefly.
        const onKey = (e: KeyboardEvent) => {
          if (e.key !== "Tab") return;
          lenis.stop();
          window.setTimeout(() => lenis.start(), 120);
        };
        window.addEventListener("keydown", onKey);
        return () => {
          window.removeEventListener("keydown", onKey);
          gsap.ticker.remove(tick);
          gsap.ticker.lagSmoothing(500, 33);
          lenis.destroy();
          setLenis(null);
        };
      },
    );
    return () => mm.revert();
  }, []);

  // Scroll reveals: CSS owns the motion, this only flips data-in once.
  useGSAP(
    () => {
      const els = gsap.utils.toArray<HTMLElement>("[data-reveal]");
      if (!els.length) return;
      ScrollTrigger.batch(els, {
        start: "top 88%",
        once: true,
        interval: 0.05,
        onEnter: (batch) =>
          (batch as HTMLElement[]).forEach((el, i) => {
            el.style.setProperty("--d", `${i * 90}ms`);
            el.dataset.in = "true";
          }),
      });
      const refresh = () => ScrollTrigger.refresh();
      void document.fonts.ready.then(refresh);
      return () => {
        // Triggers are killed by useGSAP's context revert.
      };
    },
    { dependencies: [pathname], revertOnUpdate: true },
  );

  useEffect(() => {
    document.documentElement.style.setProperty("--dur-reveal", `${DUR.reveal}ms`);
  }, []);

  return <>{children}</>;
}
