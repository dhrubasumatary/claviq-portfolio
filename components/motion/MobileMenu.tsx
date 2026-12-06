"use client";

import { useEffect, useRef, useState } from "react";
import { TransitionLink } from "./TransitionLink";

const LINKS = [
  { href: "/#intro", label: "01 Intro" },
  { href: "/#prototypes", label: "02 Prototypes" },
  { href: "/#method", label: "03 Method" },
  { href: "/#contact", label: "04 Contact" },
];

/** Menu toggle for widths below 900px. Same four anchors as the desktop index, plus the email. */
export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);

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
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  return (
    <div className="mobile-menu">
      <button
        ref={btn}
        type="button"
        className="menu-btn mono"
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
