"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** The prototype list. It is a keyboard tab stop only while the row actually scrolls sideways (below 900px). */
export function CardsRow({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLUListElement>(null);
  const [scrolls, setScrolls] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setScrolls(el.scrollWidth > el.clientWidth + 1);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      removeEventListener("resize", measure);
    };
  }, []);

  return (
    <ul ref={ref} className="cards" tabIndex={scrolls ? 0 : undefined} aria-label={scrolls ? "Prototypes, swipe for more" : "Prototypes"}>
      {children}
    </ul>
  );
}
