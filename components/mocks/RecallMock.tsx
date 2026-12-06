"use client";

import { setChip, show, useDemo, type Beat } from "../motion/useDemo";
import { Initials, MockWindow, StateChip } from "./MockWindow";

const STEPS = ["Due", "Sent", "Replied", "Booked"] as const;

type State = 0 | 1 | 2 | 3;

const ROWS: { name: string; what: string; when: string; via: string; final: State; next?: (typeof STEPS)[number] }[] = [
  { name: "Priya S.", what: "6-month hygiene recall", when: "Tue 14", via: "WhatsApp", final: 3 },
  { name: "Tom R.", what: "Check-up and scale", when: "Tue 14", via: "SMS", final: 2, next: "Booked" },
  { name: "Anita K.", what: "Crown review", when: "Wed 15", via: "Email", final: 1 },
  { name: "Marcus L.", what: "6-month hygiene recall", when: "Thu 16", via: "WhatsApp", final: 0 },
];

// Beats address rows through these names, so a renamed row cannot silently stop animating.
const [PRIYA, TOM, ANITA] = ROWS.map((r) => r.name);

// Recalls go out, the draft to Tom appears, Priya replies and books, then Tom replies.
const BEATS: Beat[] = [
  [350, (r) => setChip(r, PRIYA, 1)],
  [500, (r) => setChip(r, TOM, 1)],
  [650, (r) => setChip(r, ANITA, 1)],
  [1300, (r) => show(r, 1)],
  [2100, (r) => setChip(r, PRIYA, 2)],
  [2700, (r) => setChip(r, PRIYA, 3)],
  [3300, (r) => setChip(r, TOM, 2)],
];

export function RecallMock() {
  const ref = useDemo(BEATS);
  return (
    <div className="mock mock-recall" aria-hidden="true" ref={ref}>
      <MockWindow app="Practice recalls">
        <div className="tabs">
          <span className="tab tab-on">This week</span>
          <span className="tab">Overdue</span>
          <span className="tab">Booked</span>
        </div>
        <ul className="rows">
          {ROWS.map((r) => (
            <li key={r.name} className="r-row">
              <Initials name={r.name} />
              <span className="r-main">
                <span className="r-name">{r.name}</span>
                <span className="r-sub">{r.what}</span>
              </span>
              <span className="r-side">
                <StateChip id={r.name} states={STEPS.slice(0, r.next ? STEPS.indexOf(r.next) : r.final + 1)} final={r.final} live={r.final === 3 ? [3] : []} next={r.next} />
                <span className="r-meta">
                  {r.when}
                  <span className="r-via"> / {r.via}</span>
                </span>
              </span>
            </li>
          ))}
        </ul>
        <p className="draft" data-s="1">
          <span className="draft-k">Draft to Tom</span>
          Hi Tom, it is time for your check-up. Tue 14 at 09:30 or Wed 15 at 16:00?
        </p>
        <div className="board-foot">
          <span className="board-foot-k">Next free slot</span>
          <span className="board-foot-v">Tue 14, 09:30</span>
        </div>
      </MockWindow>
    </div>
  );
}
