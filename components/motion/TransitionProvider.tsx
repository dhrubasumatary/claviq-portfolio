"use client";

import { createContext, startTransition, useCallback, useContext, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { TransitionEngine, type GoRequest } from "@/lib/transition";

interface Api {
  /** Returns false when the engine is not mounted yet, so the caller can let the browser navigate. */
  go: (req: GoRequest) => boolean;
  warm: () => void;
}

const TransitionContext = createContext<Api | null>(null);

export function useTransition() {
  const ctx = useContext(TransitionContext);
  if (!ctx) throw new Error("useTransition must be used inside TransitionProvider");
  return ctx;
}

export function TransitionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<TransitionEngine | null>(null);
  const routerRef = useRef(router);
  const announced = useRef(pathname);
  const [announcement, setAnnouncement] = useState("");

  useEffect(() => {
    routerRef.current = router;
  }, [router]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const engine = new TransitionEngine(canvas, {
      push: (href) => startTransition(() => routerRef.current.push(href)),
    });
    engineRef.current = engine;
    const warm = () => void engine.warm();
    const hasIdle = "requestIdleCallback" in window;
    const idle = hasIdle ? window.requestIdleCallback(warm, { timeout: 2000 }) : window.setTimeout(warm, 1500);
    return () => {
      if (hasIdle) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.routeChanged();
    // Announce only when the path differs from the last announced one, so the first load and StrictMode re-runs stay silent.
    if (announced.current === pathname) return;
    announced.current = pathname;
    // Clear first so an unchanged title still updates the live region on later route changes.
    setAnnouncement("");
    const t = window.setTimeout(() => setAnnouncement(document.title), 50);
    return () => window.clearTimeout(t);
  }, [pathname]);

  const go = useCallback((req: GoRequest) => {
    const engine = engineRef.current;
    if (!engine) return false;
    engine.go(req);
    return true;
  }, []);
  const warm = useCallback(() => void engineRef.current?.warm(), []);

  return (
    <TransitionContext.Provider value={{ go, warm }}>
      {children}
      <canvas ref={canvasRef} className="transition-canvas" aria-hidden="true" />
      <div className="sr-only" aria-live="polite" role="status">
        {announcement}
      </div>
    </TransitionContext.Provider>
  );
}
