"use client";

import { useEffect, useRef, useState } from "react";
import { TransitionLink } from "./TransitionLink";

const LINKS = [
  { href: "/#prototypes", label: "Prototypes" },
  { href: "/#method", label: "How it works" },
  { href: "/#contact", label: "Contact" },
];

/** Menu toggle for widths below 900px. Same anchors as the desktop nav, plus the email. */
export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        btn.current?.focus();
      }
    };
    const onResize = () => {
      if (window.innerWidth >= 900) setOpen(false);
    };
    const onPointer = (e: PointerEvent) => {
      if (e.target instanceof Node && !root.current?.contains(e.target)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  return (
    <div ref={root} className="mobile-menu">
      <button
        ref={btn}
        type="button"
        className="menu-btn"
        aria-expanded={open}
        aria-controls="mobile-menu-panel"
        onClick={() => setOpen((v) => !v)}
      >
        {open ? "Close" : "Menu"}
      </button>
      <nav id="mobile-menu-panel" className="menu-panel" aria-label="Page sections" hidden={!open}>
        {LINKS.map((l) => (
          <TransitionLink key={l.href} href={l.href} short onClick={() => setOpen(false)}>
            {l.label}
          </TransitionLink>
        ))}
        <a href="mailto:sales@claviq.ai" onClick={() => setOpen(false)}>
          sales@claviq.ai
        </a>
      </nav>
    </div>
  );
}
