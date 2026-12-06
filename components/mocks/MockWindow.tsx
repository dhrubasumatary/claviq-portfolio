import type { ReactNode } from "react";

/** App window chrome shared by the sample mocks. Decorative: the card title and copy carry the meaning. */
export function MockWindow({ app, children }: { app: string; children: ReactNode }) {
  return (
    <div className="win">
      <div className="win-bar">
        <span className="win-app">{app}</span>
        <span className="win-sample">Sample data</span>
      </div>
      {children}
    </div>
  );
}

/** Square initials tile, so rows read as people without grey placeholder blocks. */
export function Initials({ name }: { name: string }) {
  const [first, last] = name.split(" ");
  return (
    <span className="initials" aria-hidden="true">
      {first[0]}
      {last?.[0]}
    </span>
  );
}

/**
 * Chip that can step through states. All states stack in one grid cell, so the width is fixed and the
 * server renders only the final one visible. The live demo moves it with setChip in components/motion/useDemo.
 * `next` is the hover-only state shown by .card:hover (the existing "one state moves forward" cue).
 */
export function StateChip({ id, states, final, live, next }: { id: string; states: string[]; final: number; live: number[]; next?: string }) {
  return (
    <span
      className={`chip chip-stack${live.includes(final) ? " chip-live" : ""}${next ? " flip" : ""}`}
      data-chip={id}
      data-final={final}
      data-live={live.join(",")}
    >
      {states.map((s, i) => (
        <span key={s} className={`cs${i === final ? " cs-on" : ""}${next && i === final ? " flip-a" : ""}`}>
          {s}
        </span>
      ))}
      {next && <span className="flip-b">{next}</span>}
    </span>
  );
}
