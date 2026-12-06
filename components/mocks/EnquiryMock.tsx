"use client";

import { show, typing, useDemo, type Beat } from "../motion/useDemo";
import { MockWindow } from "./MockWindow";

// Enquiry lands, the reply is typed and sent, the status moves to replied, then viewing requested.
const BEATS: Beat[] = [
  [350, (r) => show(r, 1)],
  [1000, (r) => show(r, 2)],
  [1500, (r) => typing(r, 3)],
  [2600, (r) => show(r, 3)],
  [3100, (r) => show(r, 4)],
  [3800, (r) => show(r, 5)],
];

export function EnquiryMock() {
  const ref = useDemo(BEATS);
  return (
    <div className="mock mock-enquiry" aria-hidden="true" ref={ref}>
      <MockWindow app="Enquiries">
        <div className="listing">
          <svg className="listing-art" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1">
            <path d="M6 42V18l12-8v32M18 42V6l24 10v26M4 42h40M24 16h4M24 24h4M24 32h4M34 22h4M34 30h4M10 24h4M10 32h4" />
          </svg>
          <span className="listing-text">
            <span className="listing-title">3 BHK, Beltola, Guwahati</span>
            <span className="listing-sub">Rs 85 L / 3 bed / 1,350 sq ft</span>
          </span>
        </div>
        <div className="thread">
          <div className="who" data-s="1">
            <span className="who-name">Rahul D.</span>
            <span className="chip">Portal enquiry</span>
            <span className="who-time">Sat 10:42</span>
          </div>
          <p className="bubble bubble-in" data-s="2">Is this still available? Budget is Rs 80-90 L.</p>
          <p className="bubble bubble-out" data-s="3" data-ty="">
            Hi Rahul, yes it is. Viewings are open Sat 11:00 or Sun 16:00. Which suits you?
          </p>
          <div className="status">
            <span className="chip" data-s="4">Replied</span>
            <span className="chip chip-live" data-s="5">Viewing requested</span>
          </div>
          <div className="who who-earlier">
            <span className="who-name">Anita M.</span>
            <span className="chip">Phone call</span>
            <span className="who-time">Fri 17:20</span>
            <span className="chip chip-live">Viewing booked</span>
          </div>
        </div>
        <div className="board-foot">
          <span className="board-foot-k">Next viewing</span>
          <span className="board-foot-v">Sat 11:00, Beltola</span>
        </div>
      </MockWindow>
    </div>
  );
}
