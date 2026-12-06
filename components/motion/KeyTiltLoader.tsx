"use client";

import { useEffect } from "react";

/** Idle-loads the pointer tilt so it stays out of first-load JS. Renders nothing. */
export function KeyTiltLoader() {
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let stop: (() => void) | undefined;
    let cancelled = false;
    const run = () => {
      import("./KeyTilt")
        .then((m) => {
          if (cancelled) return;
          stop = m.startKeyTilt();
        })
        .catch(() => undefined); // optional enhancement, fall back to a static key
    };
    const w = window as Window & { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    const idle = typeof w.requestIdleCallback === "function";
    const id = idle ? w.requestIdleCallback!(run, { timeout: 2000 }) : window.setTimeout(run, 1500);
    return () => {
      cancelled = true;
      if (idle) w.cancelIdleCallback?.(id);
      else window.clearTimeout(id);
      stop?.();
    };
  }, []);
  return null;
}
