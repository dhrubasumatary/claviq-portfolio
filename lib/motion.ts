// Single source for motion tokens. CSS mirrors these in app/globals.css (:root).
export const DITHER_CELL = 6; // 4 failed the A9 2 ms mean gate at 4x CPU throttle, so the documented 6 px fallback is used

export const EASE = {
  out: "cubic-bezier(.16,1,.3,1)",
  ctl: "cubic-bezier(.25,1,.5,1)",
  io: "cubic-bezier(.65,0,.35,1)",
} as const;

// arrow mirrors the 300ms literal on .arrow in globals.css; --dur-3 (400ms) is the reveal-side token, not the arrow.
export const DUR = { press: 150, small: 250, arrow: 300, reveal: 700, hero: 900 } as const;

// Opening sequence timeline in ms from first paint. CSS mirrors it in the Load sequence block of app/globals.css.
export const HERO = { eyebrow: 0, words: 120, keyStart: 150, keyDissolve: DUR.hero, cta: 700, chips: 850, settled: 1200, failsafe: 1900 } as const;

export const TRANSITION = {
  desktop: { cover: 320, reveal: 400 },
  mobile: { cover: 260, reveal: 340 },
  short: { cover: 240, reveal: 360 },
  watchdog: 1200,
  hardStop: 2600,
} as const;

export const MOBILE_MAX = 899;

export type CoverName = "ink" | "paper" | "lime";

export const COVER_COLORS: Record<CoverName, readonly [number, number, number]> = {
  ink: [17, 19, 15],
  paper: [234, 236, 227],
  lime: [208, 236, 145],
};
