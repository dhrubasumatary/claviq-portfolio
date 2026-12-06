"use client";

import { show, useDemo, type Beat } from "../motion/useDemo";
import { MockWindow } from "./MockWindow";

type Lead = { who: string; what: string; note: string; fly?: boolean };

const COLS: { name: string; step: number; live?: boolean; cards: Lead[] }[] = [
  {
    name: "New",
    step: 1,
    cards: [
      { who: "Sanjay P.", what: "Term life", note: "Website form" },
      { who: "Kavya M.", what: "SIP / mutual fund", note: "Referral" },
      { who: "Ritu S.", what: "Child plan", note: "Missed call" },
    ],
  },
  {
    name: "Contacted",
    step: 2,
    cards: [
      { who: "Arjun T.", what: "Health cover", note: "Replied 2h ago" },
      { who: "Neha B.", what: "Retirement plan", note: "Follow-up Fri" },
    ],
  },
  {
    name: "Meeting set",
    step: 3,
    live: true,
    cards: [
      { who: "Dev R.", what: "Term life", note: "Tue 15:00", fly: true },
      { who: "Farah K.", what: "SIP review", note: "Thu 11:30" },
    ],
  },
];

// Dev R. is the card that moves: it starts over the Contacted column, is dragged across, and lands in Meeting set.
const fly = (r: HTMLElement) => {
  const card = r.querySelector<HTMLElement>("[data-fly]");
  const from = r.querySelectorAll<HTMLElement>(".col")[1];
  const to = card?.closest<HTMLElement>(".col");
  if (!card || !from || !to) return;
  const a = from.getBoundingClientRect();
  const b = to.getBoundingClientRect();
  const c = card.getBoundingClientRect();
  const z = c.width / card.offsetWidth || 1; // the window is CSS-zoomed on wide screens
  r.style.setProperty("--fx", `${(a.left - b.left) / z}px`);
  r.style.setProperty("--fy", `${(a.top + 36 - c.top) / z}px`);
};

const BEATS: Beat[] = [
  [300, (r) => show(r, 1)],
  [700, (r) => show(r, 2)],
  [1100, (r) => show(r, 3)],
  [2000, (r) => r.querySelector("[data-fly]")?.setAttribute("data-act", "")],
  [3000, (r) => show(r, 4)],
  [3500, (r) => show(r, 5)],
];

export function PipelineMock() {
  const ref = useDemo(BEATS, fly);
  return (
    <div className="mock mock-pipeline" aria-hidden="true" ref={ref}>
      <MockWindow app="Advisor pipeline">
        <div className="board">
          {COLS.map((c) => (
            <div key={c.name} className="col">
              <p className={`col-h${c.live ? " col-h-live" : ""}`}>{c.name}</p>
              {c.cards.map((k) => (
                <div
                  key={k.who}
                  className={`kcard${c.live ? " kcard-live" : ""}`}
                  data-s={c.step}
                  data-fly={k.fly ? "" : undefined}
                >
                  <span className="kcard-who">{k.who}</span>
                  <span className="kcard-what">{k.what}</span>
                  <span className="kcard-note">{k.note}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
        <div className="board-foot" data-s="4">
          <span className="board-foot-k">Next up</span>
          <span className="board-foot-v">Call Dev R. before Tue 15:00</span>
          <span className="chip chip-live" data-s="5">Reminder set</span>
        </div>
      </MockWindow>
    </div>
  );
}
