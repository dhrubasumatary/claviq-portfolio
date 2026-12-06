"use client";

import { useEffect, useRef } from "react";
import { KeyTiltLoader } from "./motion/KeyTiltLoader";
import { playVeil } from "@/lib/heroVeil";

/**
 * The lit, bevelled key, a pre-rendered palette PNG (public/key.png, public/key-m.png below 900 px, see
 * scripts/gen-key-3d.mjs). Decorative. The image is painted from first paint; a CSS ink veil (.hero-mark::after) covers
 * it until hydration, when a canvas dither dissolves the veil from the bit to the bow.
 */
export function HeroMark() {
  const box = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !box.current || !stage.current || !img.current) return;
    let started = false;
    const stop = playVeil(
      box.current,
      stage.current,
      img.current,
      () => {
        started = true;
        root.setAttribute("data-intro", "run");
      },
      () => root.setAttribute("data-intro", "done"),
    );
    return () => {
      stop();
      if (started) root.setAttribute("data-intro", "done"); // StrictMode re-run before the veil starts must keep the CSS veil
    };
  }, []);

  return (
    <div className="hero-mark" aria-hidden="true" ref={box}>
      <div className="hero-mark-float">
        <div className="hero-mark-tilt">
          <div className="key-stage" ref={stage}>
          <picture>
            <source media="(max-width: 899px)" srcSet="/key-m.png" />
            {/* eslint-disable-next-line @next/next/no-img-element -- pre-rendered palette PNG, picture swaps the 620 px asset on mobile */}
            <img
              ref={img}
              src="/key.png"
              alt=""
              width={1240}
              height={1240}
              decoding="async"
              fetchPriority="high"
              className="key-img"
            />
          </picture>
          </div>
        </div>
      </div>
      <KeyTiltLoader />
    </div>
  );
}
