import type { gsap as GsapType } from "gsap";
import { COVER_COLORS, MOBILE_MAX, TRANSITION, type CoverName } from "./motion";
import { scrollToY } from "./scroll";
import type { Dither } from "./dither";

export interface GoRequest {
  /** In-page destination, e.g. "#prototypes". */
  target?: string;
  /** Route destination, e.g. "/". May carry a hash. */
  href?: string;
  origin?: { x: number; y: number };
  keyboard?: boolean;
  short?: boolean;
}

interface Deps {
  push: (href: string) => void;
}

let gsap: typeof GsapType;
type Tween = ReturnType<typeof GsapType.to>;

type Phase = "idle" | "cover" | "wait" | "reveal";

/**
 * Page-state transition. A Bayer-dithered canvas grows from the click origin,
 * the page jumps while covered, then the cover clears. Never locks input,
 * retargets on a second click, and skips to the reveal on wheel, touch or key.
 */
export class TransitionEngine {
  private dither: Dither | null = null;
  private loading: Promise<void> | null = null;
  private state = { v: 0 };
  private tween: Tween | null = null;
  private phase: Phase = "idle";
  private req: GoRequest | null = null;
  private color = COVER_COLORS.ink;
  private sprinkle = COVER_COLORS.lime;
  private watchdog: ReturnType<typeof setTimeout> | null = null;
  private hardStop: ReturnType<typeof setTimeout> | null = null;
  private skipped = false;
  private completed = 0;
  private readonly root = document.documentElement;
  private instantNav = false;
  private readonly onSkip = () => this.skip();
  private readonly onKeySkip = (e: KeyboardEvent) => {
    if (e.key === "Shift" || e.key === "Control" || e.key === "Alt" || e.key === "Meta" || e.key === "Tab") return;
    this.skip();
  };
  private readonly onResize = () => this.dither?.resize();

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly deps: Deps,
  ) {
    window.addEventListener("resize", this.onResize, { passive: true });
  }

  /** Load the dither module ahead of the first click. */
  warm(): Promise<void> {
    if (this.dither) return Promise.resolve();
    this.loading ??= Promise.all([import("./dither"), import("gsap")])
      .then(([m, g]) => {
        gsap = g.gsap;
        this.dither = m.createDither(this.canvas);
      })
      .catch((err) => {
        // Navigation falls back to instant jumps; surface the cause in development only.
        if (process.env.NODE_ENV !== "production") console.warn("Dither transition unavailable", err);
        this.dither = null;
      });
    return this.loading;
  }

  go(req: GoRequest) {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const plain = reduced || req.keyboard || !this.dither;
    // A new request replaces a pending route wait, and an instant jump replaces a running cover, so phase, tween and flags never disagree.
    if (this.phase === "wait" || (plain && this.phase !== "idle")) {
      this.tween?.kill();
      this.end(false);
    }
    if (plain) {
      if (!this.dither && !reduced && !req.keyboard) void this.warm();
      this.instant(req);
      return;
    }
    this.cover(req);
  }

  /** Called once the new route has rendered. */
  routeChanged() {
    if (this.phase !== "wait") return;
    if (this.instantNav) this.finishInstant();
    else this.finishSwap();
  }

  destroy() {
    window.removeEventListener("resize", this.onResize);
    this.tween?.kill();
    this.end(false);
  }

  // ---- internals ----

  private isMobile() {
    return window.innerWidth <= MOBILE_MAX;
  }

  private durations(req: GoRequest) {
    if (req.short || req.href) return TRANSITION.short;
    return this.isMobile() ? TRANSITION.mobile : TRANSITION.desktop;
  }

  private targetEl(req: GoRequest): HTMLElement | null {
    const hash = req.target ?? (req.href?.includes("#") ? `#${req.href.split("#")[1]}` : null);
    if (!hash || hash === "#") return null;
    try {
      return document.querySelector<HTMLElement>(hash);
    } catch {
      return null;
    }
  }

  private coverFor(req: GoRequest): CoverName {
    const el = this.targetEl(req);
    const name = el?.closest<HTMLElement>("[data-cover]")?.dataset.cover as CoverName | undefined;
    return name && name in COVER_COLORS ? name : "ink";
  }

  private paint(mode: "cover" | "reveal") {
    this.dither?.paint(this.state.v, mode, this.color, this.sprinkle);
  }

  private cover(req: GoRequest) {
    const d = this.dither;
    if (!d) return;
    this.req = req;
    this.skipped = false;
    this.tween?.kill();

    const origin = req.origin ?? { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    d.setOrigin(origin.x, origin.y);
    const name = req.href && !this.targetEl(req) ? "ink" : this.coverFor(req);
    this.color = COVER_COLORS[name];
    this.sprinkle = name === "lime" ? COVER_COLORS.ink : COVER_COLORS.lime;

    if (this.phase === "idle") {
      this.canvas.style.display = "block";
      this.root.dataset.transition = "1";
      this.listen(true);
      this.hardStop = setTimeout(() => this.forceEnd(), TRANSITION.hardStop);
    }
    this.phase = "cover";
    if (this.watchdog) clearTimeout(this.watchdog);

    const dur = (this.durations(req).cover / 1000) * Math.max(0.35, 1 - this.state.v);
    this.paint("cover");
    this.tween = gsap.to(this.state, {
      v: 1,
      duration: dur,
      ease: "power2.out",
      onUpdate: () => this.paint("cover"),
      onComplete: () => this.swap(),
    });
  }

  private swap() {
    const req = this.req;
    if (!req) return;
    if (req.href && !this.isSamePage(req)) {
      this.phase = "wait";
      this.deps.push(req.href);
      this.watchdog = setTimeout(() => this.finishSwap(), TRANSITION.watchdog);
      return;
    }
    this.finishSwap();
  }

  private isSamePage(req: GoRequest) {
    if (!req.href) return true;
    const path = req.href.split("#")[0] || window.location.pathname;
    return path === window.location.pathname;
  }

  private finishSwap() {
    const req = this.req;
    if (!req) return;
    if (this.watchdog) clearTimeout(this.watchdog);
    // If the route has not arrived yet, jumping would focus the old page. Reveal only.
    if (this.isSamePage(req)) this.jump(req);
    this.phase = "reveal";
    const reveal = this.durations(req).reveal / 1000;
    this.tween?.kill();
    this.tween = gsap.to(this.state, {
      v: 0,
      duration: reveal,
      ease: "power2.inOut",
      timeScale: this.skipped ? 2.5 : 1,
      onUpdate: () => this.paint("reveal"),
      onComplete: () => this.end(true),
    });
    if (this.skipped) this.tween.timeScale(2.5);
  }

  private skip() {
    if (this.phase === "idle") return;
    this.skipped = true;
    if (this.phase === "cover" && this.tween) this.tween.progress(1);
    else if (this.phase === "reveal" && this.tween) this.tween.timeScale(2.5);
  }

  private forceEnd() {
    if (this.phase === "idle") return;
    if (this.phase === "cover" && this.req) {
      // The cover stalled before swap(), so run the swap now: it still pushes the route and keeps the watchdog.
      this.tween?.kill();
      this.state.v = 1;
      this.swap();
      return;
    }
    if (this.req && this.phase !== "reveal" && this.isSamePage(this.req)) this.jump(this.req);
    this.tween?.kill();
    this.state.v = 0;
    this.end(true);
  }

  private end(count: boolean) {
    if (this.watchdog) clearTimeout(this.watchdog);
    if (this.hardStop) clearTimeout(this.hardStop);
    this.watchdog = this.hardStop = null;
    this.listen(false);
    this.dither?.clear();
    this.canvas.style.display = "none";
    delete this.root.dataset.transition;
    this.phase = "idle";
    this.instantNav = false;
    this.req = null;
    this.state.v = 0;
    if (count) {
      this.completed += 1;
      this.root.dataset.transitions = String(this.completed);
    }
  }

  private listen(on: boolean) {
    const fn = on ? "addEventListener" : "removeEventListener";
    window[fn]("wheel", this.onSkip, { passive: true });
    window[fn]("touchmove", this.onSkip, { passive: true });
    if (on) window.addEventListener("keydown", this.onKeySkip);
    else window.removeEventListener("keydown", this.onKeySkip);
  }

  /** Reduced motion, keyboard activation, or no canvas: jump now, fade the heading in. */
  private instant(req: GoRequest) {
    if (req.href && !this.isSamePage(req)) {
      this.req = req;
      this.phase = "wait";
      this.deps.push(req.href);
      this.instantNav = true;
      this.watchdog = setTimeout(() => this.finishInstant(), TRANSITION.watchdog);
      return;
    }
    this.jump(req, true);
  }

  /** Completes a cross-route instant jump: heading fade, no canvas, no transition count. */
  private finishInstant() {
    const req = this.req;
    if (this.watchdog) clearTimeout(this.watchdog);
    this.watchdog = null;
    this.instantNav = false;
    this.phase = "idle";
    this.req = null;
    if (req && this.isSamePage(req)) this.jump(req, true);
  }

  /** The swap itself: scroll, history, focus. */
  private jump(req: GoRequest, fade = false) {
    const el = this.targetEl(req);
    if (el) {
      const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
      const y = el.id === "intro" ? 0 : el.getBoundingClientRect().top + window.scrollY - margin;
      scrollToY(Math.max(0, Math.round(y)));
      this.alignInRow(el);
      const hash = `#${el.id}`;
      if (window.location.hash !== hash) history.replaceState(history.state, "", hash);
      this.focusHeading(el, fade);
    } else {
      scrollToY(0);
      const h1 = document.querySelector<HTMLElement>("main h1");
      if (h1) this.focusHeading(h1, fade);
    }
    window.dispatchEvent(new Event("scroll"));
  }

  /** On phones the cards sit in a horizontal row: bring the target card to the row's start edge. */
  private alignInRow(el: HTMLElement) {
    const row = el.closest<HTMLElement>(".cards");
    const item = el.closest<HTMLElement>("li");
    if (!row || !item || row.scrollWidth <= row.clientWidth + 1) return;
    const pad = parseFloat(getComputedStyle(row).paddingLeft) || 0;
    const left = row.scrollLeft + item.getBoundingClientRect().left - row.getBoundingClientRect().left - pad;
    row.scrollTo({ left: Math.max(0, Math.round(left)), behavior: "instant" });
  }

  private focusHeading(el: HTMLElement, fade: boolean) {
    const heading = el.matches("h1,h2,h3") ? el : (el.querySelector<HTMLElement>("h1,h2,h3") ?? el);
    heading.setAttribute("tabindex", "-1");
    heading.focus({ preventScroll: true });
    if (fade) {
      heading.classList.remove("is-arriving");
      void heading.offsetWidth;
      heading.classList.add("is-arriving");
      const done = (e: AnimationEvent) => {
        if (e.target !== heading) return; // animationend from child elements bubbles up
        heading.classList.remove("is-arriving");
        heading.removeEventListener("animationend", done);
      };
      heading.addEventListener("animationend", done);
    }
  }
}
