"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

/** 1px lime progress line under the header. Also flags the header once the page has scrolled. */
export function ScrollProgress() {
  const bar = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    const set = gsap.quickSetter(bar.current, "scaleX") as (v: number) => void;
    const header = document.querySelector<HTMLElement>("[data-header]");
    ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => {
        set(self.progress);
        if (header) header.dataset.scrolled = self.scroll() > 4 ? "true" : "false";
      },
    });
  }, []);

  return (
    <div className="progress" aria-hidden="true">
      <span ref={bar} />
    </div>
  );
}
