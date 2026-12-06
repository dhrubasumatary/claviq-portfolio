"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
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
  const pathname = usePathname();

  useEffect(() => {
    const links = nav.current?.querySelectorAll<HTMLAnchorElement>("a");
    if (!links?.length || !document.getElementById("intro")) return;
    const setCurrent = (id: string) =>
      links.forEach((a) => {
        if (a.dataset.id === id) a.setAttribute("aria-current", "true");
        else a.removeAttribute("aria-current");
      });
    const els = ITEMS.map(({ id }) => document.getElementById(id)).filter((e): e is HTMLElement => !!e);
    if (process.env.NODE_ENV !== "production" && els.length !== ITEMS.length) console.warn("HeaderIndex: a section id in ITEMS is missing from the page");
    let raf = 0;
    const update = () => {
      raf = 0;
      const line = window.innerHeight * 0.55;
      let current: string = ITEMS[0].id;
      for (const el of els) if (el.getBoundingClientRect().top <= line) current = el.id;
      setCurrent(current);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [pathname]); // re-binds after a client navigation back from the 404 page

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
