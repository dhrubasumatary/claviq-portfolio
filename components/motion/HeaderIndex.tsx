"use client";

import { useRef } from "react";
import { ScrollTrigger, useGSAP } from "@/lib/gsap";
import { TransitionLink } from "./TransitionLink";

const ITEMS = [
  { id: "intro", label: "01 Intro" },
  { id: "prototypes", label: "02 Prototypes" },
  { id: "method", label: "03 Method" },
  { id: "contact", label: "04 Contact" },
] as const;

/** Scroll-spy index. The current section gets aria-current. */
export function HeaderIndex() {
  const nav = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const links = nav.current?.querySelectorAll<HTMLAnchorElement>("a");
      if (!links?.length || !document.getElementById("intro")) return;
      const setCurrent = (id: string) =>
        links.forEach((a) => {
          if (a.dataset.id === id) a.setAttribute("aria-current", "true");
          else a.removeAttribute("aria-current");
        });
      ITEMS.forEach(({ id }) => {
        const el = document.getElementById(id);
        if (!el) return;
        ScrollTrigger.create({
          trigger: el,
          start: "top 55%",
          endTrigger: id === "contact" ? "footer" : el,
          end: id === "contact" ? "bottom bottom" : "bottom 55%",
          onToggle: (self) => self.isActive && setCurrent(id),
        });
      });
      setCurrent("intro");
    },
    { scope: nav },
  );

  return (
    <nav ref={nav} className="header-index" aria-label="Page sections">
      {ITEMS.map(({ id, label }) => (
        <TransitionLink key={id} href={`/#${id}`} data-id={id} short>
          {label}
        </TransitionLink>
      ))}
    </nav>
  );
}
