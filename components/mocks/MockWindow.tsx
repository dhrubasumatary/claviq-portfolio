import type { ReactNode } from "react";

/** App window chrome shared by the four sample mocks. Decorative: the card title and copy carry the meaning. */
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
