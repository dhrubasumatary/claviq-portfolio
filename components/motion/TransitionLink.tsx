"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTransition } from "./TransitionProvider";

type Props = Omit<React.ComponentProps<typeof Link>, "href"> & {
  href: string;
  /** Shorter transition for nearby jumps (header index, chips). */
  short?: boolean;
};

/** next/link whose same-page hashes and route changes run through the dither transition. */
export function TransitionLink({ href, short, onClick, onPointerEnter, onFocus, children, ...rest }: Props) {
  const { go, warm } = useTransition();
  const pathname = usePathname();

  return (
    <Link
      href={href}
      onPointerEnter={(e) => {
        warm();
        onPointerEnter?.(e);
      }}
      onFocus={(e) => {
        warm();
        onFocus?.(e);
      }}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        if (rest.download !== undefined && rest.download !== false) return;
        if (rest.target && rest.target !== "_self") return;
        if (rest.replace || rest.scroll === false) return; // plain next/link behaviour for callers that need it
        if (!href.startsWith("/") && !href.startsWith("#")) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const origin = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
        const [path, hash] = href.split("#");
        const samePage = hash && (path === "" || path === pathname);
        const started = go({
          ...(samePage ? { target: `#${hash}` } : { href }),
          origin,
          keyboard: e.detail === 0,
          short,
        });
        // Before the engine mounts, let next/link navigate natively.
        if (started) e.preventDefault();
      }}
      {...rest}
    >
      {children}
    </Link>
  );
}
