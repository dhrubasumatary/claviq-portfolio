"use client";

import { show, typing, useDemo, type Beat } from "../motion/useDemo";
import { MockWindow } from "./MockWindow";

// Nudge arrives, quick replies appear, Reorder is chosen, Meera's reply lands, confirmation is typed and sent.
const BEATS: Beat[] = [
  [350, (r) => show(r, 1)],
  [1000, (r) => show(r, 2)],
  [1250, (r) => show(r, 3)],
  [1500, (r) => show(r, 4)],
  [2100, (r) => r.querySelector(".q-main")?.setAttribute("data-act", "")],
  [2600, (r) => show(r, 6)],
  [3000, (r) => typing(r, 7)],
  [4000, (r) => show(r, 7)],
];

function Ticks() {
  return (
    <svg className="ticks" viewBox="0 0 18 10" width="16" height="9" fill="none" stroke="currentColor" strokeWidth="1.4">
      <path d="M1 5.5 4 8.5 10 1.5M7 8.5 8.5 8.5 15 1.5" />
    </svg>
  );
}

export function ReorderMock() {
  const ref = useDemo(BEATS);
  return (
    <div className="mock mock-reorder" aria-hidden="true" ref={ref}>
      <MockWindow app="WhatsApp">
        <div className="chat-head">
          <span className="chat-title">Order #2041</span>
          <span className="chat-sub">Cold-pressed coffee, 500 g</span>
        </div>
        <div className="thread">
          <p className="bubble bubble-out" data-s="1">
            Hi Meera, your coffee from 12 May should be running low. Reorder the same 500 g?
            <span className="b-time">09:10</span>
          </p>
          <div className="quick">
            <span className="q q-main" data-s="2">Reorder</span>
            <span className="q" data-s="3">Change grind</span>
            <span className="q" data-s="4">Not now</span>
          </div>
          <p className="bubble bubble-in" data-s="6">
            Yes, same again
            <span className="b-time">
              09:14 <Ticks />
            </span>
          </p>
          <p className="bubble bubble-out" data-s="7" data-ty="">
            Done. Arrives Thursday.
            <span className="b-time">09:14</span>
          </p>
        </div>
      </MockWindow>
    </div>
  );
}
